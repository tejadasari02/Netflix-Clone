const express=require("express");
const { body, validationResult } = require("express-validator");

const adminOnly=require("../middleware/AdminOnly");
const verifyToken=require("../middleware/verifyToken");
const{createMovie,getAllMovies,getMovieById,getFeaturedMovies,getTrendingMovies,updateMovie,deleteMovie}=require("../controllers/moviecontroller");

const router=express.Router();


const checkValidation=(req,res,next)=>{
    const errors=validationResult(req);
    if(!errors.isEmpty()){
        return res.status(400).json({
            success:false,
            message:"Validation failed",
            errors:errors.array()
        });
    }
    next();
};

const createMovieValidation = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Movie title is required"),

    body("description")
        .trim()
        .notEmpty()
        .withMessage("Movie description is required"),

    body("category")
        .notEmpty()
        .withMessage("Category ID is required")
        .isMongoId()
        .withMessage("Invalid category ID"),

    body("releaseYear")
        .isInt({ min: 1888, max: 2100 })
        .withMessage("Enter a valid release year"),

    body("duration")
        .isInt({ min: 1 })
        .withMessage("Duration must be at least 1 minute")
];

const updateMovieValidation = [
    body("title")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Movie title cannot be empty"),

    body("description")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Description cannot be empty"),

    body("category")
        .optional()
        .isMongoId()
        .withMessage("Invalid category ID"),

    body("releaseYear")
        .optional()
        .isInt({ min: 1888, max: 2100 })
        .withMessage("Invalid release year"),

    body("duration")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Duration must be at least 1 minute"),

    body("isFeatured")
        .optional()
        .isBoolean()
        .withMessage("isFeatured must be true or false"),

    body("isPublished")
        .optional()
        .isBoolean()
        .withMessage("isPublished must be true or false"),

    body("isActive")
        .optional()
        .isBoolean()
        .withMessage("isActive must be true or false")
];



router.get("/featured", getFeaturedMovies);
router.get("/trending", getTrendingMovies);
router.get("/", getAllMovies);
router.get("/:id", getMovieById);

router.post(
    "/create",
    verifyToken,
    adminOnly,
    createMovieValidation,
    checkValidation,
    createMovie
);
router.put(
    "/:id",
    verifyToken,
    adminOnly,
    updateMovieValidation,
    checkValidation,
    updateMovie
);

router.delete(
    "/:id",
    verifyToken,
    adminOnly,
    deleteMovie
);

module.exports=router;