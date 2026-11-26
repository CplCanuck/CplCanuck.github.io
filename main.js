import { setCardShelf } from "./cards.js";

document.addEventListener("DOMContentLoaded", ()=>{
// Get node to insert under
const productShelf = document.querySelector("ul#productShelf");

const dataURL = "https://dummyjson.com/products?limit=100";
let myProducts = [];
const productCardTemplate = document.querySelector("template#productCard");



// Get products to display
fetch(dataURL)
    .then( resp => resp.json())
    .then( data => {
        // Cache products
        myProducts = data.products;

        // Display all products
        setCardShelf(myProducts, myProducts.length, productShelf, productCardTemplate);
    })
    .catch( err => console.error(err)); // Print to console for now - TODO
});
