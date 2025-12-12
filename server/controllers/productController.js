const Product = require('../models/Product');
const mongoose = require('mongoose');

// @desc    Register a new product
// @route   POST /api/products
// @access  Public
const createProduct = async (req, res) => {
    try {
        const { sku, name, price, category, image, description } = req.body;

        if (!sku || !name || !price || !category || !image) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const existingProduct = await Product.findOne({ sku });
        if (existingProduct) {
            return res.status(400).json({ message: 'Product with this SKU already exists' });
        }

        const product = new Product({
            sku,
            name,
            price,
            category,
            image,
            description
        });

        const savedProduct = await product.save();
        res.status(201).json(savedProduct);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all products with pagination
// @route   GET /api/products?page=1&limit=2
// @access  Public
const getProducts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10; // Default to 10 if not specified
        const skip = (page - 1) * limit;

        const count = await Product.countDocuments();
        const products = await Product.find({})
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 }); // Newest first

        res.json({
            products,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            totalProducts: count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Public
const updateProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const { sku, name, price, category, image, description } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            // Check if SKU is being updated and if it conflicts
            if (sku && sku !== product.sku) {
                const existingProduct = await Product.findOne({ sku });
                if (existingProduct) {
                    return res.status(400).json({ message: 'Product with this SKU already exists' });
                }
            }

            product.sku = sku || product.sku;
            product.name = name || product.name;
            product.price = price || product.price;
            product.category = category || product.category;
            product.image = image || product.image;
            product.description = description || product.description;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Public
const deleteProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Product ID' });
        }

        const product = await Product.findById(req.params.id);

        if (product) {
            await product.deleteOne();
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
