import { setCardShelf } from "./cards.js";
import { setCache, getCache, delCache, flushCache } from "./cache.js";

document.addEventListener("DOMContentLoaded", ()=>{
// Set up product shelf
const productShelf = document.querySelector("ul#productShelf");
const productCardTemplate = document.querySelector("template#productCard");
// Helper
const setCards = (products, maxLength)=> { setCardShelf(products, maxLength, productShelf, productCardTemplate); };

const dataURL = "https://dummyjson.com/products?limit=100";
let myProducts = [];

// Get products to display
fetch(dataURL)
    .then( resp => resp.json())
    .then( data => {
        // Cache products
        myProducts = data.products;

        // Display all products
        setCards(myProducts, myProducts.length);
    })
    .catch( err => console.error(err)); // Print to console for now - TODO
});
