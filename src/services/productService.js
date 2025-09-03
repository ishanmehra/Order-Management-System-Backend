const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class ProductService {
  async getAllProducts(filters = {}) {
    return prisma.product.findMany({
      where: filters,
      include: {
        supplier: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async createProduct(supplierId, productData) {
    return prisma.product.create({
      data: {
        ...productData,
        supplierId
      },
      include: {
        supplier: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async updateProduct(id, supplierId, updates) {
    // First check if the product exists and belongs to the supplier
    const product = await prisma.product.findFirst({
      where: {
        id,
        supplierId
      }
    });

    if (!product) {
      throw new Error('Product not found or unauthorized');
    }

    return prisma.product.update({
      where: { id },
      data: updates,
      include: {
        supplier: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async checkStock(productId, quantity, unitOfMeasure) {
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // Convert quantity to product's base unit if necessary
    let requestedQuantity = quantity;
    if (unitOfMeasure !== product.unitOfMeasure) {
      if (
        (product.unitOfMeasure === 'KG' && unitOfMeasure === 'GM') ||
        (product.unitOfMeasure === 'LT' && unitOfMeasure === 'ML')
      ) {
        requestedQuantity = quantity / product.conversionFactor;
      } else if (
        (product.unitOfMeasure === 'GM' && unitOfMeasure === 'KG') ||
        (product.unitOfMeasure === 'ML' && unitOfMeasure === 'LT')
      ) {
        requestedQuantity = quantity * product.conversionFactor;
      } else {
        throw new Error('Invalid unit conversion');
      }
    }

    if (product.stockQuantity < requestedQuantity) {
      throw new Error('Insufficient stock');
    }

    return {
      product,
      convertedQuantity: requestedQuantity
    };
  }

  async updateStock(productId, quantity, increment = false) {
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      throw new Error('Product not found');
    }

    const newQuantity = increment
      ? product.stockQuantity + quantity
      : product.stockQuantity - quantity;

    if (newQuantity < 0) {
      throw new Error('Insufficient stock');
    }

    return prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: newQuantity }
    });
  }

  async updateStockQuantity(id, supplierId, stockQuantity) {
    // First check if the product exists and belongs to the supplier
    const product = await prisma.product.findFirst({
      where: {
        id,
        supplierId
      }
    });

    if (!product) {
      throw new Error('Product not found or unauthorized');
    }

    return prisma.product.update({
      where: { id },
      data: { stockQuantity },
      include: {
        supplier: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }
}

module.exports = new ProductService();
