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
    viewsCount: {
    type: Number,
    default: 0
     },
     ispublished: {
        type: Boolean,
        default: true
     },
    

    isActive: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },

}, {
    timestamps: true
});

module.exports = mongoose.model("Movie", movieSchema);