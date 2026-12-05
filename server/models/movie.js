const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },

    poster: {
        type: String,
        required: true
    },

    backdrop: {
        type: String,
        default: ""
    },

    releaseYear: {
        type: Number,
        required: true
    },

    duration: {
        type: Number,
        required: true
    },

    language: {
        type: String,
        default: "English"
    },
    

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Movie", movieSchema);