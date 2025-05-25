import React from "react";
import cover from "../assets/cover.png";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import RecipeItems from "../components/RecipeItems";
import { useNavigate } from "react-router-dom";

export default function Home() {
    const navigate = useNavigate();
    return (
        <>
            <section className="home">
                <div className='left'>
                    <h1>Recipe FoodieLog</h1>
                    <h5>FoodieTable is where your recipes find their home. From secret family classics to late-night kitchen experiments, WORRY NO MORE! Search fast, sort easy, and save the dishes you never want to forget. FoodieLog keeps your kitchen stories just a click away.</h5>
                    <button onClick={()=>navigate("/addRecipe")}>Share your foodie</button>
                </div>  
                <div className='right'>
                    <img src={cover} width="320px" height="300px"></img>
                </div>
            </section>
            <div className="bg"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"><path fill="#ffc0cb" fillOpacity="1" d="M0,64L34.3,85.3C68.6,107,137,149,206,149.3C274.3,149,343,107,411,85.3C480,64,549,64,617,64C685.7,64,754,64,823,96C891.4,128,960,192,1029,186.7C1097.1,181,1166,107,1234,101.3C1302.9,96,1371,160,1406,192L1440,224L1440,320L1405.7,320C1371.4,320,1303,320,1234,320C1165.7,320,1097,320,1029,320C960,320,891,320,823,320C754.3,320,686,320,617,320C548.6,320,480,320,411,320C342.9,320,274,320,206,320C137.1,320,69,320,34,320L0,320Z"></path></svg>
            </div>

            <div className='recipe'>
                <RecipeItems />
            </div>
        </>
    )
}