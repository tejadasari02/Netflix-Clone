const mongoose = require('mongoose');
const Movie = require('../models/movie');
const Category = require('../models/category');


const createMovie=async(req,res)=>{
    try{
      
        const { title, description, category, poster, backdrop, releaseYear, duration, language } = req.body;
        if (!title || !category || !poster || !releaseYear || !duration) {
            return res.status(400).
            json({ success: false, message: "Missing required fields" });
            
        }

        if (!mongoose.Types.ObjectId.isValid(category)) {
            return res.status(400).json({ success: false, message: "Invalid category ID" });
        }

       const existingCategory = await Category.findOne({
            _id: category,
            isActive: true
        });

        if (!existingCategory) {
            return res.status(404).json({ success: false, message: "Category not found" });
        }

       
      const newMovie = await Movie.create({
    title,
    description,
    category,
    poster,
    backdrop,
    releaseYear,
    duration,
    language,
    isActive: true
});
        return res.status(201).json({ success: true, message: "Movie created successfully", movie: newMovie });

    }catch(error){
        console.error("Create movie error:", error);
        res.status(500).json({ success: false, message: "Error creating movie" });
    }
}

const getAllMovies = async (req, res) => {

    try{

        const movies=await Movie.find({
            isActive:true,
            
        })
        .populate("category", "name slug")
        .sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: movies.length, movies });

    }catch(error){
        console.error("Get all movies error:", error);
        res.status(500).json({ success: false, message: "Error retrieving movies" });
    }
}

const getMovieById = async (req, res) => {

    try{
        const {id}=req.params;
        if(!mongoose.Types.ObjectId.isValid(id)){
            return res.status(400).json({ success: false, message: "Invalid movie ID" });
        }


        const movie=await Movie.findById({
            _id:id,
            isActive:true,
            ispublished:true
        }).populate("category", "name slug");
        if(!movie){
            return res.status(404).json({ success: false, message: "Movie not found" });
        }
        return res.status(200).json({
            success:true,
            message:"Movie retrieved successfully",
            movie

        })

    }catch(error){
        console.error("get movie by ID error:", error);
        res.status(500).json({ success: false, message: "Error retrieving movie" });

    }
}

const updateMovie = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, poster, backdrop, releaseYear, duration, language, ispublished } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid movie ID" });
        }

        const movie = await Movie.findById(id);
        if (!movie) {
            return res.status(404).json({ success: false, message: "Movie not found" });
        }

       if (req.body.category) {
            if (!mongoose.isValidObjectId(req.body.category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }
             const categoryExists = await Category.findOne({
                _id: req.body.category,
                isActive: true
            });

            if (!categoryExists) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found or inactive"
                });
            }
        }
        const allowedFields = ['title', 'description', 'category', 'poster', 'backdrop', 'releaseYear', 'duration', 'language', 'ispublished'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                movie[field] = req.body[field];
            }
        });
        await movie.save();
        return res.status(200).json({ success: true, message: "Movie updated successfully", movie });
    } catch (error) {
        console.error("Update movie error:", error);
        res.status(500).json({ success: false, message: "Error updating movie" });
    }
};

const deleteMovie = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid movie ID"
            });
        }

        const movie = await Movie.findByIdAndDelete(id);

        if (!movie) {
            return res.status(404).json({
                success: false,
                message: "Movie not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Movie deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete movie",
            error: error.message
        });
    }
};


module.exports = {
    createMovie,
    getAllMovies,
    getMovieById,
    updateMovie,
    deleteMovie
};