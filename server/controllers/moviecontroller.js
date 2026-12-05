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
        const movie = await Movie.findOne({
    _id: id,
    isActive: true,
    isPublished: true
}).populate("category", "name slug");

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
    isActive: true,
    isFeatured: false
});
        return res.status(201).json({ success: true, message: "Movie created successfully", movie: newMovie });

    }catch(error){
        console.error("Create movie error:", error);
        res.status(500).json({ success: false, message: "Error creating movie" });
    }
}


const getAllMovies = async (req, res) => {
    try {
        const {
            search,
            category,
            year,
            language,
            sort = "newest",
            page = 1,
            limit = 10
        } = req.query;
        
      
        const filter = {
            isActive: true,
            ispublished: true,
            
        };

        
        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        
        if (category) {
            if (!mongoose.isValidObjectId(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID"
                });
            }

            filter.category = category;
        }

        
        if (year) {
            const releaseYear = Number(year);

            if (!Number.isInteger(releaseYear)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid release year"
                });
            }

            filter.releaseYear = releaseYear;
        }

       
        if (language) {
            filter.language = {
                $regex: language,
                $options: "i"
            };
        }

        
        let sortOption = { createdAt: -1 };

        if (sort === "oldest") {
            sortOption = { createdAt: 1 };
        } else if (sort === "year") {
            sortOption = { releaseYear: -1 };
        }

        
        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(
            50,
            Math.max(1, Number(limit) || 10)
        );

        const skip = (currentPage - 1) * pageLimit;

       
        const [movies, totalMovies] = await Promise.all([
            Movie.find(filter)
                .populate("category", "name slug")
                .sort(sortOption)
                .skip(skip)
                .limit(pageLimit),

            Movie.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalMovies,
            currentPage,
            totalPages: Math.ceil(totalMovies / pageLimit),
            count: movies.length,
            movies
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch movies",
            error: error.message
        });
    }
};


const getFeaturedMovies = async (req, res) => {
    try {
        const movies = await Movie.find({
            isActive: true,
            ispublished: true,
            isFeatured: true
           
        })
        .populate("category", "name slug")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch featured movies",
            error: error.message
        });
    }
};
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


const getTrendingMovies = async (req, res) => {
    try {
        const movies = await Movie.find({
            isActive: true,
            ispublished: true
        })
        .populate("category", "name slug")
        .sort({ createdAt: -1 })
        .limit(10);

        return res.status(200).json({
            success: true,
            count: movies.length,
            movies
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch trending movies",
            error: error.message
        });
    }
};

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
        const allowedFields = [
    'title',
    'description',
    'category',
    'poster',
    'backdrop',
    'releaseYear',
    'duration',
    'language',
    'ispublished',
    'isFeatured',
    'isActive'
];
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
    getFeaturedMovies,
    getTrendingMovies,
    updateMovie,
    deleteMovie
};