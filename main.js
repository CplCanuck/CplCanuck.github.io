import { setCardShelf, setLoadingCards } from "./cards.js";
import { setCache, getCache, isCached, delCache, flushCache } from "./cache.js";

document.addEventListener("DOMContentLoaded", ()=>{
// Set up product shelf
const productShelf = document.querySelector("ul#productShelf");
const productCardTemplate = document.querySelector("template#productCard");
const loadingCardTemplate = document.querySelector("template#loadingCard");
// Helper
const setCards = (products)=> { setCardShelf(products, products.length, productShelf, productCardTemplate); };

const dataURL = "https://dummyjson.com/products?limit=100";
let products = [];
const productsKey = "products"


if(!isCached(productsKey)){
    // Start card loading animations
    setLoadingCards(20, productShelf, loadingCardTemplate);

    // If not cached, get products to display
    fetch(dataURL)
        .then( resp => resp.json())
        .then( data => {
            // Cache products
            products = data.products;
            setCache(productsKey, products);
    
            // Display all products
            setCards(products);
        })
        .catch( err => console.error(err)); // Print to console for now - TODO
} else {
    products = getCache(productsKey);
    setCards(products);
    flushCache();
}
});
