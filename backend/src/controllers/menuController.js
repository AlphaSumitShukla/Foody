const MenuItem = require('../models/MenuItem');

exports.getAllMenuItems = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const items = await MenuItem.getAll({ category, search });
    res.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

exports.getMenuItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await MenuItem.getById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Item with id ${id} not found`
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await MenuItem.getCategories();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};
