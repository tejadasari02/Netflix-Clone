const express = require("express");

const {validationResult, body} = require("express-validator");

const {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");


const verifyToken = require("../middleware/verifyToken");

const adminOnly = require("../middleware/AdminOnly");
const router = express.Router();

const checkValidation = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }
    next();
};

const createValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Category name is required"),


    body("description")
    .optional()
    
    .isLength({ max: 500 })
    .withMessage("Description must be at most 500 characters"),

    body("image")
    .optional()
    .isString()
    
    .withMessage("Image must be a valid URL"),
];

const updateValidation = [
    body("name")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Category name cannot be empty"),
    body("description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Description must be at most 500 characters"),
    body("image")
        .optional()
        .isString()
        
        .withMessage("Image must be a valid URL"),

     body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be a boolean value"),
];


// router.get("/", verifyToken, adminOnly, getAllCategories);
// router.get("/:id", verifyToken, adminOnly, getCategoryById);

router.get("/", getAllCategories);
router.get("/:id", getCategoryById);


router.post(
    "/create",
    verifyToken,
    adminOnly,
    createValidation,
    checkValidation,
    createCategory
);

router.put(
    "/:id",
    verifyToken,
    adminOnly,
    updateValidation,
    checkValidation,
    updateCategory
);

router.delete(
    "/:id",
    verifyToken,
    adminOnly,
    deleteCategory
);

module.exports = router;