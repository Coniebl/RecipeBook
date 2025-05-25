const express = require('express');
const { getRecipes, getRecipe, addRecipe, editRecipe, deleteRecipe, upload } = require('../controller/recipe');
const router = express.Router();


router.get('/',getRecipes); //get all recipes   
router.get('/:id',getRecipe); //get recipe by id
router.post('/', upload.single('file'),addRecipe); //create recipe
router.put('/:id',editRecipe); //update recipe by id
router.delete('/:id',deleteRecipe); //delete recipe by id

module.exports = router