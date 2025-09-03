const { PrismaClient } = require('@prisma/client');
const productService = require('./productService');
const { notifyOrderStatusChange } = require('../websocket/orderSocket');
const prisma = new PrismaClient();

class OrderService {
  async getOrders(userId, role) {
    const where = {};
    
    // Filter orders based on user role
    if (role === 'BUYER') {
      where.buyerId = userId;
    } else if (role === 'SUPPLIER') {
      where.orderItems = {
        some: {
          product: {
            supplierId: userId
          }
        }
      };
    }
    // Admin can see all orders

    return prisma.order.findMany({
      where,
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        orderItems: {
          include: {
            product: {
              include: {
                supplier: {
                  select: {
                    id: true,
                    name: true,
                    email: true
                  }
                }
              }
            }
          }
        },
        statusHistory: {
          include: {
            changedByUser: {
              select: {
                id: true,
                name: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async createOrder(buyerId, items) {
    // Use transaction to ensure all operations succeed or fail together
    try {
      return await prisma.$transaction(async (tx) => {
        // Check stock and calculate prices for all items
        const itemsWithDetails = await Promise.all(
          items.map(async (item) => {
            try {
              const { product, convertedQuantity } = await productService.checkStock(
                item.productId,
                item.quantity,
                item.unitOfMeasure
              );

              return {
                ...item,
                product, // Include the full product object
                convertedQuantity,
                priceSnapshotAtOrder: product.pricePerUnit
              };
            } catch (error) {
              console.error(`Error processing item ${JSON.stringify(item)}: ${error.message}`);
              throw error;
            }
          })
        );

      // Create order
      const order = await tx.order.create({
        data: {
          buyerId,
          status: 'PENDING',
          orderItems: {
            create: itemsWithDetails.map(item => ({
              productId: item.productId,
              quantity: item.convertedQuantity,
              unitOfMeasure: item.unitOfMeasure,
              conversionFactor: item.product.conversionFactor,  // Get conversionFactor from product
              priceSnapshotAtOrder: item.priceSnapshotAtOrder
            }))
          },
          statusHistory: {
            create: {
              prevStatus: 'PENDING', // We can't use null, so set it to the same as newStatus for new orders
              newStatus: 'PENDING',
              changedByUser: {
                connect: { id: buyerId } // Connect to the existing user
              }
            }
          }
        },
        include: {
          orderItems: {
            include: {
              product: true
            }
          }
        }
      });

      return order;
    });
  } catch (error) {
    console.error(`Error creating order: ${error.message}`);
    throw error;
  }
  }

  async updateOrderStatus(orderId, newStatus, userId) {
    try {
      console.log(`Updating order ${orderId} to status ${newStatus} by user ${userId}`);
      
      // First check if the order exists
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          orderItems: {
            include: {
              product: true
            }
          }
        }
      });

      if (!order) {
        console.log(`Order with ID ${orderId} not found`);
        throw new Error('Order not found');
      }

      if (order.status === newStatus) {
        throw new Error('Order is already in this status');
      }

      // Handle stock updates when order is approved
      if (newStatus === 'APPROVED') {
        // Decrease stock for all items
        for (const item of order.orderItems) {
          await productService.updateStock(item.productId, item.quantity);
        }
      }

      // Handle stock updates when order is cancelled after being approved
      if (order.status === 'APPROVED' && newStatus === 'CANCELLED') {
        // Increase stock for all items
        for (const item of order.orderItems) {
          await productService.updateStock(item.productId, item.quantity, true);
        }
      }

      // Try to notify about status change
      try {
        if (typeof notifyOrderStatusChange === 'function') {
          notifyOrderStatusChange(orderId, newStatus);
        }
      } catch (error) {
        console.error(`Error notifying status change: ${error.message}`);
        // Don't throw here, we still want to update the status
      }

      // Update order status and create status history entry
      const updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          status: newStatus,
          statusHistory: {
            create: {
              prevStatus: order.status,
              newStatus: newStatus,
              changedByUserId: userId // This will be used by Prisma to establish the relation
            }
          }
        },
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          buyer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          statusHistory: {
            orderBy: {
              createdAt: 'desc'
            },
            include: {
              changedByUser: {
                select: {
                  id: true,
                  name: true,
                  role: true
                }
              }
            }
          }
        }
      });

      console.log(`Successfully updated order ${orderId} status to ${newStatus}`);
      return updatedOrder;
    } catch (error) {
      console.error(`Error updating order status: ${error.message}`);
      throw error;
    }
  }

  async getAnalytics() {
    const [ordersByStatus, orderItems] = await Promise.all([
      // Get orders count by status
      prisma.order.groupBy({
        by: ['status'],
        _count: true
      }),
      // Get all fulfilled order items with product and supplier info
      prisma.orderItem.findMany({
        where: {
          order: {
            status: 'FULFILLED'
          }
        },
        include: {
          product: {
            include: {
              supplier: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              }
            }
          }
        }
      })
    ]);

    // Calculate revenue by supplier manually
    const supplierRevenue = {};
    for (const item of orderItems) {
      const supplierId = item.product.supplier.id;
      if (!supplierRevenue[supplierId]) {
        supplierRevenue[supplierId] = {
          supplier: item.product.supplier,
          totalQuantity: 0,
          revenue: 0
        };
      }
      supplierRevenue[supplierId].totalQuantity += item.quantity;
      supplierRevenue[supplierId].revenue += item.quantity * item.product.pricePerUnit;
    }

    return {
      ordersByStatus: ordersByStatus.reduce((acc, curr) => {
        acc[curr.status] = curr._count;
        return acc;
      }, {}),
      revenueBySupplier: Object.values(supplierRevenue)
    };
  }
}

module.exports = new OrderService();
