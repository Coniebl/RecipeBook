import React from 'react';
import { useLoaderData } from "react-router-dom";
import foodie from '../assets/foodie.png';
import { BsStopwatchFill } from "react-icons/bs";
import { FaHeart } from "react-icons/fa6";

export default function RecipeItems() {
const allRecipes = useLoaderData();
console.log(allRecipes)

const recipes = Array.isArray(allRecipes) ? allRecipes : [];
    return (
        <>
            <div className='card-container'>
                {
                    recipes.map((recipe, index) => {
                        return (
                            <div key={index} className='card'>
                                <img src={foodie} width='120px' height='100px'></img>
                                <div className='card-body'>
                                    <div className='title'>{recipe.title}</div>
                                    <div className='icons'>
                                        <div className='time'><BsStopwatchFill />30mins</div>
                                        <FaHeart />
                                    </div>
                                </div>
                            </div>
                        )
                    })
                }

            </div>
        </>
    )
}