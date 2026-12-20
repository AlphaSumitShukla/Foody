const db = require('../config/db');
const { isDbConnected } = require('../config/mongo');
const MenuItemModel = require('./schemas/MenuItemModel');

function formatMongoItem(doc) {
  return {
    id: doc.itemId,
    name: doc.name,
    price: doc.price,
    numericPrice: doc.numericPrice,
    category: doc.category,
    isVeg: doc.isVeg,
    description: doc.description,
    image: doc.image,
    rating: doc.rating,
    isPopular: doc.isPopular
  };
}

class MenuItem {
  static async getAll({ category, search } = {}) {
    if (isDbConnected()) {
      const filter = {};
      if (category && category !== 'All') {
        filter.category = new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
      }
      if (search) {
        const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
      }
      const docs = await MenuItemModel.find(filter).sort({ itemId: 1 }).lean();
      return docs.map(formatMongoItem);
    }

    let items = [...db.products];

    if (category && category !== 'All') {
      items = items.filter(
        item => item.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        item => item.name.toLowerCase().includes(q) ||
                (item.description && item.description.toLowerCase().includes(q))
      );
    }

    return items;
  }

  static async getById(id) {
    const numericId = parseInt(id, 10);
    if (isDbConnected()) {
      const doc = await MenuItemModel.findOne({ itemId: numericId }).lean();
      return doc ? formatMongoItem(doc) : null;
    }
    return db.products.find(item => item.id === numericId) || null;
  }

  static async getCategories() {
    if (isDbConnected()) {
      const docs = await MenuItemModel.find({}, { category: 1, itemId: 1 }).sort({ itemId: 1 }).lean();
      const categories = ['All', ...new Set(docs.map(d => d.category))];
      return categories;
    }
    const categories = ['All', ...new Set(db.products.map(p => p.category))];
    return categories;
  }
}

module.exports = MenuItem;
