import { setCardShelf, setLoadingCards, clearCardShelf } from "./modules/cards.js";
import { setCache, getCache, isCached, delCache, flushCache } from "./modules/cache.js";

document.addEventListener("DOMContentLoaded", ()=>{
// Get nodes from document
const productShelf = document.querySelector("ul#productShelf");
const productCardTemplate = document.querySelector("template#productCard");
const loadingCardTemplate = document.querySelector("template#loadingCard");
const shelfError = document.querySelector("div#shelfErrorDisplay p");

const dataURL = "https://dummyjson.com/products?limit=100";
let products = [];
const productsKey = "products"

// Set view enums(ish)
// https://www.geeksforgeeks.org/javascript/enums-in-javascript/
const Views = Object.freeze({
    HOME: "homeView",
    BROWSE: "browseView",
    SINGLE_PRODUCT: "singleProductView",
    SHOPPING_CART: "shoppingCartView"
});


flushCache(); //! TEST
fetchProducts();



/*

    Functions

*/

/* Helper Functions */
function setShelfError(text){
    shelfError.textContent = text;
    shelfError.classList.remove("hidden");
}

function clearShelfError(){
    shelfError.textContent = "";
    shelfError.classList.add("hidden");
}

async function fetchProducts() {
    if (!isCached(productsKey)){
        // Start card loading animations
        setLoadingCards(20, productShelf, loadingCardTemplate);

        // If not cached, get products to display
        fetch(dataURL)
            .then( resp => {
                // Make sure we get a response back from the API
                // Errors from docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
                if (!resp.ok) throw new Error(`API Call Error ${resp.status}: ${resp.statusText}`);

                console.log(resp instanceof Response);
                
                return resp.json();
            })
            .then( data => {
                // Make sure we parse out the data and that we have an array
                if (!data || !Array.isArray(data.products)){
                    throw new TypeError(`TypeError: Missing Array from API Call`)
                }

                // Cache products
                products = data.products;
                setCache(productsKey, products);
        
                // Display all products
                setCards(products);
            })
            .catch( error => {
                // Error handling
                /* Might show the user an unsecure error
                (As in a security risk/showing how the code works?)
                if I haven't thought of all the errors this could be catching */

                // Catch JSON not parsing correctly
                if (error instanceof SyntaxError){
                    setShelfError(`SyntaxError: ${error.message}`);

                // Catch everything else
                } else if (error instanceof Error){
                    setShelfError(error.message);
                }

                // Remove loading card animation
                clearShelf();
            }); 
    } else {
        products = getCache(productsKey);
        setCards(products);
    }
}

/* View Functions */
function setView(view){
    switch(view){
        case Views.HOME:
            console.log(view);
            break;
        case Views.BROWSE:
            console.log(view);
            break;
        case Views.SINGLE_PRODUCT:
            console.log(view);
            break;
        case Views.SHOPPING_CART:
            console.log(view);
            break;
        default:
            console.log(view);
            break;
    }
}

/* Aliased Functions */
function setCards(products){
    setCardShelf(products, products.length, productShelf, productCardTemplate);
};

function clearShelf(){
    clearCardShelf(productShelf);
};

});
