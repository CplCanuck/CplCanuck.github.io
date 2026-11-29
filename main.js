import { setCardShelf, setLoadingCards, clearCardShelf } from "./modules/cards.js";
import { setCache, getCache, isCached, delCache, flushCache } from "./modules/cache.js";

document.addEventListener("DOMContentLoaded", ()=>{
/* 
    -=-=-=-=-=-
    Variables
    -=-=-=-=-=-
*/
// Get nodes from document
const productShelf = document.querySelector("ul#productShelf");
const productCardTemplate = document.querySelector("template#productCard");
const loadingCardTemplate = document.querySelector("template#loadingCard");
const shelfError = document.querySelector("div#shelfErrorDisplay p");
const viewNodes = document.querySelectorAll(".view");
const aboutUsPopup = document.querySelector("dialog#aboutUs");

const dataURL = "https://dummyjson.com/products?limit=100";
let products = [];
const categories = new Set();
const tags = new Set();
const productsKey = "products"

// Set view enums(ish)
// https://www.geeksforgeeks.org/javascript/enums-in-javascript/
const Views = Object.freeze({
    HOME: "homeView",
    BROWSE: "browseView",
    SINGLE_PRODUCT: "singleProductView",
    SHOPPING_CART: "shoppingCartView"
});



/*
    -=-=-=-=-=-
    Driver Code
    -=-=-=-=-=-
*/
flushCache(); //! TEST
// Page Start up
(()=> {
    addHeaderLinks();
    addAboutUsButtonHandlers();
    displayAllProducts();
    setView(Views.HOME);
})();

console.log(categories);
console.log(tags);



/*
    -=-=-=-=-=-
    Functions
    -=-=-=-=-=-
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

/* Header Functions */
function addHeaderLinks(){
    // I'm fine querying the document in this function, since this should only be called once at on page startup.
    const nav = document.querySelector("nav#headerLinks");
    const logo = document.querySelector("a#headerLogo");

    nav.addEventListener("click", (e)=>{
        const a = e.target;
        // Make sure the target is a link
        if(a.nodeName !== "A")
            return;

        switch(a.id){
            case "headerHome":
                setView(Views.HOME);
                break;
            case "headerBrowse":
                setView(Views.BROWSE);
                break;
            case "headerAbout":
                enableAboutUs();
                break;
            default:
                console.error(`Could not find view to match ${a.id}`);
                break;
        }
    });

    logo.addEventListener("click", ()=>{
        setView(Views.HOME);
    });
}

/* Browse View Functions */
async function fetchProducts() {
    if (!isCached(productsKey)){
        // Start card loading animations
        setLoadingCards(20, productShelf, loadingCardTemplate);

        // If not cached, get products to display
        await fetch(dataURL)
            .then( resp => {
                // Make sure we get a response back from the API
                // Errors from docs: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
                if (!resp.ok) throw new Error(`API Call Error ${resp.status}: ${resp.statusText}`);
                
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
    }
}

async function displayAllProducts(){
    // Clear any displayed errors
    clearShelfError();

    // Generate Product categories and tags
    await generateProductMetaData();

    // Display available products
    setCards(products);
}

async function generateProductMetaData(){
    // populate the products array if it hasn't been yet
    if(products.length === 0)
        await fetchProducts();

    // Generate categories and tags from the product(s) we have
    generateProductCategories();
    generateProductTags();
}

function generateProductCategories(){
    // Early exit if no products exist
    if(products.length === 0)
        return false;

    // Add categories to the set
    products.forEach( (p)=>{
        categories.add(p.category);
    } );

    return true;
}

function generateProductTags(){
    // Early exit if no products exist
    if(products.length === 0)
        return false;

    // Add tags to the set
    products.forEach( (p)=>{
        p.tags.forEach( (t)=>{
            tags.add(t);
        });
    });

    return true;
}

/* About Us Dialog/Popup Functions */
function addAboutUsButtonHandlers(){
    aboutUsPopup.querySelector("button#aboutUsExit").addEventListener("click", ()=>{ disableAboutUs(); });
    aboutUsPopup.querySelector("button#aboutUsClose").addEventListener("click", ()=>{ disableAboutUs(); });
}

function enableAboutUs(){
    aboutUsPopup.showModal();
}

function disableAboutUs(){
    aboutUsPopup.close();
}

/* View Functions */
function setView(view){
    const validViews = Object.values(Views); // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values
    if(validViews.includes(view)){
        hideViews();
        document.querySelector(`#${view}`).classList.remove("hidden");
    } else {
        console.error(`${view} is an invalid view`);
    }
}

function hideViews(){
    viewNodes.forEach((v)=>{ v.classList.add("hidden"); });
}

/* Aliased Functions */
function setCards(products){
    setCardShelf(products, products.length, productShelf, productCardTemplate);
};

function clearShelf(){
    clearCardShelf(productShelf);
};

});
