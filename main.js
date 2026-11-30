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
const featuredProductsShelf = document.querySelector("ul#featuredProductsShelf");
const productCardTemplate = document.querySelector("template#productCard");
const loadingCardTemplate = document.querySelector("template#loadingCard");
const shelfError = document.querySelector("div#shelfErrorDisplay p");
const viewNodes = document.querySelectorAll(".view");
const aboutUsPopup = document.querySelector("dialog#aboutUs");
const cartCounter = document.querySelector("#cartCounter");
const toastList = document.querySelector("#toastList");
const toastTemplate = document.querySelector("#toastTemplate");

// Get Single Product View nodes from document
/* NOTE: This seems incredibly verbose and a little bit of an eyesore to me,
but I'm not aware of another way to do it and also only load them once on page-load */
const breadcrumbProductCategory = document.querySelector("#breadcrumbProductCategory");
const breadcrumbProductTitle = document.querySelector("#breadcrumbProductTitle");
const productImage = document.querySelector("#productImage");
const productTitle = document.querySelector("#productTitle");
const productPrice = document.querySelector("#productPrice");
const productSku = document.querySelector("#productSku");
const productRatingStars = document.querySelector("#productRatingStars");
const productTags = document.querySelector("#productTags");
const productTagTemplate = document.querySelector("#productTagTemplate");
const productAvailability = document.querySelector("#productAvailability");
const productDescription = document.querySelector("#productDescription");
const specWeight = document.querySelector("#specWeight");
const specDimensionsWidth = document.querySelector("#specDimensionsWidth");
const specDimensionsHeight = document.querySelector("#specDimensionsHeight");
const specDimensionsDepth = document.querySelector("#specDimensionsDepth");
const specWarranty = document.querySelector("#specWarranty");
const specShipping = document.querySelector("#specShipping");
const specReturnPolicy = document.querySelector("#specReturnPolicy");
const productReviewsList = document.querySelector("#productReviewsList");
const productReviewTemplate = document.querySelector("#productReviewTemplate");
const addToCartBtn = document.querySelector("#addToCartBtn");
const productQuantity = document.querySelector("#productQuantity");

// Get Shopping Cart View nodes from document
const conditionalShoppingCart = document.querySelector("#conditionalShoppingCart");
const cartEmptySection = document.querySelector("#cartEmptySection");
const cartItemsList = document.querySelector("#cartItemsList");
const cartItemTemplate = document.querySelector("#cartItemTemplate");
const summaryMerchandiseValue = document.querySelector("#summaryMerchandiseValue");
const summaryShippingValue = document.querySelector("#summaryShippingValue");
const summaryTaxValue = document.querySelector("#summaryTaxValue");
const summaryTotalValue = document.querySelector("#summaryTotalValue");


const dataURL = "https://dummyjson.com/products?limit=100";
let products = [];
let filteredProducts = [];
let cart = {};
const categories = new Set();
const tags = new Set();
const productsKey = "products"

// Enums(ish)
// https://www.geeksforgeeks.org/javascript/enums-in-javascript/
const Views = Object.freeze({
    HOME: "homeView",
    BROWSE: "browseView",
    SINGLE_PRODUCT: "singleProductView",
    SHOPPING_CART: "shoppingCartView"
});

const Sorts = Object.freeze({
    NO_SORT: "no-sort",
    ALPHABETICAL: "alphabetical",
    ALPHABETICAL_REVERSE: "alphabetical-reverse",
    PRICE: "price",
    PRICE_REVERSE: "price-reverse",
    CATEGORY: "category",
    CATEGORY_REVERSE: "category-reverse"
});

const ShippingCosts = Object.freeze({
    CA: Object.freeze({
        STANDARD: 10,
        EXPRESS: 25,
        PRIORITY: 35
    }),
    US: Object.freeze({
        STANDARD: 15,
        EXPRESS: 25,
        PRIORITY: 50
    }),
    INT: Object.freeze({
        STANDARD: 20,
        EXPRESS: 30,
        PRIORITY: 50
    }) 
});

const canadianTaxRate = 0.05;
let shippingCost = ShippingCosts.CA.STANDARD; // Initial Value
let shippingTo = ShippingCosts.CA; // Initial Values



/*
    -=-=-=-=-=-
    Driver Code
    -=-=-=-=-=-
*/
// Page Start up
(()=> {
    addHeaderLinks();
    addAboutUsButtonHandlers();
    addHomeViewHandlers();
    addBrowseHandlers();
    addSingleProductHandlers();
    addShoppingCartHandlers();
    initializeProducts();
})();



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

// Source: https://stackoverflow.com/questions/1026069/how-do-i-make-the-first-letter-of-a-string-uppercase-in-javascript
function capitalizeFirstLetter(str) {
    return String(str).charAt(0).toUpperCase() + String(str).slice(1);
}

function addToast(text){
    const clone = toastTemplate.content.cloneNode(true);
    const duration = 5000;
    const fadeOutDuration = 1000; // Hard-coded in template

    const div = clone.querySelector("div")
    div.textContent = text;

    // Add Toast to DOM
    toastList.appendChild(clone);
    
    // Start Fade out
    setTimeout(() => {
        div.classList.replace("opacity-100", "opacity-0");
    }, duration - fadeOutDuration);

    // Remove Toast from DOM after a timeout
    setTimeout( ()=>{
        toastList.removeChild(div);
    }, duration);
}



/* Header Functions */
function addHeaderLinks(){
    // I'm fine querying the document in this function, since this should only be called once at on page startup.
    const nav = document.querySelector("nav#headerLinks");
    const logo = document.querySelector("a#headerLogo");
    const cart = document.querySelector("a#headerCart");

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

    cart.addEventListener("click", ()=>{
        setView(Views.SHOPPING_CART);
    });
}

function updateCartTotal(){
    let total = 0;

    for(let property in cart){
        // Make sure it's a property we assigned
        // Source: https://stackoverflow.com/questions/8312459/iterate-through-object-properties
        if(Object.prototype.hasOwnProperty.call(cart, property)){
            // Make sure there are at least 1 of these items in the cart
            if(cart[property] >= 1){
                const quantity = cart[property];
                total += quantity;
            }
        }
    }

    cartCounter.textContent = total;
}



/* Home View Functions */
function addHomeViewHandlers(){
    addHomeViewShelfHandler();
}

function addHomeViewShelfHandler(){
    featuredProductsShelf.addEventListener("click", (e)=>{
        const clickable = e.target;

        // Only register tagged elements
        if(clickable.classList.contains("productClickable")){
            // Handle image and title clicks
            if(clickable.nodeName === "P" || clickable.nodeName === "IMG"){
                /* NOTE: Slightly bad, because we're trusting the user to not change
                the product id in the html dataset.
                Technically the user could view products in our database that
                we're choosing not to display by setting the product id,
                but at the moment, I can't think of a better way of
                the top of my ol' dome.
                Same with the add-to-card button. */
                setViewSingleProduct(clickable.dataset.id);
            }

            // Handle add-to-cart button clicks
            if(clickable.nodeName === "BUTTON"){
                // Adds 1 product to the cart
                addToCart(clickable.dataset.id, 1);
                updateCartTotal();
            }
        }
    });
}

function populateFeaturedProducts(){
    const cardAmount = 5;
    const featuredProducts = [];
    // Get random prodcuts
    for(let i=0; i<cardAmount; i++){
        // Credit for random in range: https://stackoverflow.com/questions/1527803/generating-random-whole-numbers-in-javascript-in-a-specific-range
        const cardId = Math.floor(Math.random() * (products.length + 1));
        featuredProducts.push(products[cardId]);
    }

    // Add Featured Cards to Featured Shelf
    setCardShelf(featuredProducts, featuredProducts.length, featuredProductsShelf, productCardTemplate);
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
                if (!resp.ok) throw new Error(`API Call Error ${resp.status}: ${resp.statusText}. Try refreshing the Page.`);
                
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
                if I haven't thought of all the errors this could be catching.
                Also I'm not sure how I feel about showing the errors to the
                end user in the first place, but oh well, I guess.*/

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
    
    populateFeaturedProducts();
}

function addBrowseHandlers(){
    addBrowseSortHandler();
    addBrowseClearFilterHandler();
    addBrowseAccordionHandlers();
    addBrowseShelfHandlers();
    addBrowseFilterHandler();
}

function addBrowseAccordionHandlers(){
    const accordions = document.querySelectorAll("div.accordion");

    accordions.forEach((a) => {
        const trigger = a.querySelector(".accordionLink");
        const panel = a.querySelector(".accordionDiv");

        // Make sure we have both items
        if (!trigger || !panel) return;

        trigger.addEventListener("click", (e) => {
            /* Our hrefs are "#", so that we get our mouse icon to change on hover,
            but we don't necessarily want to go to the top of the page,
            so stop that with preventDefault() */
            e.preventDefault();
            panel.classList.toggle("hidden");
        });
    });
}

function addBrowseSortHandler(){
    document.querySelector("select#productSort").addEventListener("change", (e)=>{
        sortProducts(e.target.value);
    });
}

function addBrowseClearFilterHandler(){
    document.querySelector("button#clearFilterButton").addEventListener("click", ()=>{
        const sortSelect = document.querySelector("select#productSort");
        filteredProducts = products.copyWithin();
        sortProducts(sortSelect.value);
    });
}

function addBrowseShelfHandlers(){
    productShelf.addEventListener("click", (e)=>{
        const clickable = e.target;

        // Only register tagged elements
        if(clickable.classList.contains("productClickable")){
            // Handle image and title clicks
            if(clickable.nodeName === "P" || clickable.nodeName === "IMG"){
                /* NOTE: Slightly bad, because we're trusting the user to not change
                the product id in the html dataset.
                Technically the user could view products in our database that
                we're choosing not to display by setting the product id,
                but at the moment, I can't think of a better way of
                the top of my ol' dome.
                Same with the add-to-card button. */
                setViewSingleProduct(clickable.dataset.id);
            }

            // Handle add-to-cart button clicks
            if(clickable.nodeName === "BUTTON"){
                // Adds 1 product to the cart
                addToCart(clickable.dataset.id, 1);
                updateCartTotal();
            }
        }
    });
}

function addBrowseFilterHandler(){
    document.querySelector("button#filterButton").addEventListener("click", ()=>{
        // Reset Filter
        filteredProducts = products.copyWithin();

        /* Name Filter */
        if(document.querySelector("#nameCheckbox").checked){
            const searchText = document.querySelector("#filterName").value;

            // Filter to products with titles containing the search string
            filteredProducts = filteredProducts.filter( (p)=>{
                return p.title.toLowerCase().includes(searchText.toLowerCase());
            });
        }
        /* console.log("-=-=-=-=-=-");
        console.log("After Name:");
        console.log(filteredProducts); */



        /* Category Filter */
        const filterCategories = [];
        document.querySelectorAll("#filterCategories input").forEach( (input)=>{
            if(input.checked){
                filterCategories.push(input.value);
            }
        });

        if(filterCategories.length !== 0){
            filteredProducts = filteredProducts.filter( (product)=>{
                // Assuming only one category per product
                return filterCategories.find( (p)=>{ return p == product.category; });
            });
        }
        /* console.log("After Category");
        console.log(filteredProducts); */



        /* Rating Filter */
        const filterRatings = [];
        document.querySelectorAll("#filterRatings input").forEach( (input)=>{
            if(input.checked){
                filterRatings.push(Number(input.value));
            }
        });

        if(filterRatings.length !== 0){
            filteredProducts = filteredProducts.filter( (product)=>{
                // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some
                return filterRatings.some((minRating) => {
                    const maxRating = minRating + 1;
                    return product.rating >= minRating && product.rating < maxRating;
                });
            });
        }
        /* console.log("After Ratings");
        console.log(filteredProducts); */


        
        /* Price Filter */
        // Source: https://stackoverflow.com/questions/45121155/getting-the-value-of-a-checked-radio-button-using-javascript
        const filterPriceChoice = document.querySelector('input[name="underOver"]:checked').value;
        const filterPrice = Number(document.querySelector("#filterPrice").value);
        // Make sure filterPrice is a valid number
        // filterPrice could be negative, but we don't really care.
        if(typeof filterPrice && filterPrice != NaN){
            switch(filterPriceChoice){
                case "none":
                    // Don't sort by price
                    break;
                case "under":
                    filteredProducts = filteredProducts.filter( (p)=>{
                        return p.price < filterPrice;
                    });
                    break;
                case "over":
                    filteredProducts = filteredProducts.filter( (p)=>{
                        return p.price > filterPrice;
                    });
                    break;
                default:
                    console.error(`Unknown Price Sort: ${filterPriceChoice}`);
                    break;
            }
        }
        /* console.log("After Price");
        console.log(filteredProducts); */



        /* Display Filtered Products */
        displayProducts();
    });
}

function sortProducts(type){
    switch(type){
        case Sorts.NO_SORT:
            // Do nothing!
            break;
        case Sorts.ALPHABETICAL:
            filteredProducts.sort( (a, b)=>{
                if(a.title < b.title){
                    return -1;
                } else if (a.title > b.title) {
                    return 1;
                } else {
                    return 0;
                }
            });
            break;
        case Sorts.ALPHABETICAL_REVERSE:
            filteredProducts.sort( (a, b)=>{
                if(a.title < b.title){
                    return 1;
                } else if (a.title > b.title) {
                    return -1;
                } else {
                    return 0;
                }
            });
            break;
        case Sorts.PRICE:
            filteredProducts.sort( (a, b)=>{
                if(a.price < b.price){
                    return -1;
                } else if (a.price > b.price) {
                    return 1;
                } else {
                    return 0;
                }
            });
            break;
        case Sorts.PRICE_REVERSE:
            filteredProducts.sort( (a, b)=>{
                if(a.price < b.price){
                    return 1;
                } else if (a.price > b.price) {
                    return -1;
                } else {
                    return 0;
                }
            });
            break;
        case Sorts.CATEGORY:
            filteredProducts.sort( (a, b)=>{
                if(a.category < b.category){
                    return -1;
                } else if (a.category > b.category) {
                    return 1;
                } else {
                    return 0;
                }
            });
            break;
        case Sorts.CATEGORY_REVERSE:
            filteredProducts.sort( (a, b)=>{
                if(a.category < b.category){
                    return 1;
                } else if (a.category > b.category) {
                    return -1;
                } else {
                    return 0;
                }
            });
            break;
        default:
            console.error(`Unsupported Sorting type: ${type}`);
            break;
    }

    displayProducts();
}

function displayProducts(){
    // Clear any displayed errors
    clearShelfError();

    if(filteredProducts.length === 0){
        clearShelf();
        setShelfError("No matching products");
    } else {
        setCards(filteredProducts);
    }
}

async function initializeProducts(){
    // populate the products array if it hasn't been yet
    if(products.length === 0)
        await fetchProducts();
    
    // Generate Product categories and tags
    if (categories.size === 0 || tags.size === 0)
        generateProductMetaData();
    
    // Display all available products
    filteredProducts = products.copyWithin(); // Keep original
    displayProducts();

    
    // Initialize Filters
    setBrowseFilterCategories();
    setBrowseFilterRatings();
}

function setBrowseFilterCategories(){
    const categoriesDropdown = document.querySelector("div#filterCategories");
    const template = document.querySelector("template#categoryTemplate");

    categories.forEach( (c)=>{
        const id = `category-${c}`;
        const clone = template.content.cloneNode(true);
        const input = clone.querySelector("input");
        input.id = id;
        input.name = id;
        input.value = c;

        const label = clone.querySelector("label");
        label.setAttribute("for", id);
        label.textContent = capitalizeFirstLetter(c.replace("-", " "));

        categoriesDropdown.appendChild(clone);
    });
}

function setBrowseFilterRatings(){
    const ratingsDropdown = document.querySelector("div#filterRatings");
    const template = document.querySelector("template#ratingTemplate");

    for(let i=0; i < 5; i++){
        const id = `rating-${i}`;
        const clone = template.content.cloneNode(true);
        const input = clone.querySelector("input");
        input.id = id;
        input.name = id;
        input.value = i;

        const label = clone.querySelector("label");
        label.setAttribute("for", id);
        label.textContent = `${i} to ${i + 1}★`;

        ratingsDropdown.appendChild(clone);
    }
}

function generateProductMetaData(){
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



/* Singe Product View Functions */
function addSingleProductHandlers(){
    addSpTabHandlers();
    addSpAddToCartButtonHandler();
}

function addSpTabHandlers(){
    const tab_specifications = document.querySelector("#tab-specifications");
    const specifications = document.querySelector("#specifications");
    const tab_reviews = document.querySelector("#tab-reviews");
    const reviews = document.querySelector("#reviews");

    tab_specifications.addEventListener("click", ()=>{
        specifications.classList.remove("hidden");
        reviews.classList.add("hidden");
    });

    tab_reviews.addEventListener("click", ()=>{
        reviews.classList.remove("hidden");
        specifications.classList.add("hidden");
    });
}

function addSpAddToCartButtonHandler(){
    addToCartBtn.addEventListener("click", (e)=>{
        let id = e.target.dataset.id;
        addToCart(id, productQuantity.value);
    });
}

// Do not use directly - Use setViewSingleProduct()
function setProductDisplay(product){
    const p = product;
    // Set Breadcrumbs
    breadcrumbProductCategory.textContent = capitalizeFirstLetter(product.category.replace("-", " "));
    breadcrumbProductTitle.textContent = capitalizeFirstLetter(product.title);

    // Product Image
    if(product.images[0]){
        productImage.src = product.images[0];
    } else {
        productImage.src = "./images/defaultThumbnail.webp";
    }
    productImage.alt = product.title;


    /* Product Details */
    productTitle.textContent = product.title;
    productPrice.textContent = `$${product.price}`;
    productSku.textContent = product.sku;

    if(product.rating <= 1){
        productRatingStars.textContent = "★☆☆☆☆";
    } else if (product.rating <= 2){
        productRatingStars.textContent = "★★☆☆☆";
    } else if (product.rating <= 3){
        productRatingStars.textContent = "★★★☆☆";
    } else if (product.rating <= 4){
        productRatingStars.textContent = "★★★★☆";
    } else {
        productRatingStars.textContent = "★★★★★";
    }

    productTags.replaceChildren();
    product.tags.forEach( (tag)=>{
        const clone = productTagTemplate.content.cloneNode(true);
        clone.querySelector("span").textContent = tag;

        productTags.appendChild(clone);
    });

    productAvailability.textContent = product.availabilityStatus;
    productDescription.textContent = product.description;

    // Update max you can add to cart
    if(cart[product.id]){
        productQuantity.max = product.stock - Number(cart[product.id]);
        if(productQuantity.value > productQuantity.max){
            productQuantity.value = productQuantity.max;
        }
    } else {
        productQuantity.max = product.stock;
    }


    /* Specifications */
    specWeight.textContent = product.weight;
    specDimensionsWidth.textContent = product.dimensions.width;
    specDimensionsHeight.textContent = product.dimensions.height;
    specDimensionsDepth.textContent = product.dimensions.depth;
    specWarranty.textContent = product.warrantyInformation;
    specShipping.textContent = product.shippingInformation;
    specReturnPolicy.textContent = product.returnPolicy;


    /* Reviews */
    productReviewsList.replaceChildren();

    product.reviews.forEach( (review)=>{
        const clone = productReviewTemplate.content.cloneNode(true);
        clone.querySelector(".reviewerName").textContent = review.reviewerName;

        // Source: https://stackoverflow.com/questions/63403123/js-formatting-iso-date-string-to-custom-format
        const formattedDate = new Intl.DateTimeFormat("en-CA", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            timeZone: "UTC"
            }).format(new Date(review.date));
        clone.querySelector(".reviewDate").textContent = formattedDate;

        let stars = "";
        for(let i=0; i<review.rating; i++)
            stars += "★";
        clone.querySelector(".reviewStars").textContent = stars;
        
        clone.querySelector(".reviewComment").textContent = review.comment;

        productReviewsList.appendChild(clone);
    });

    addToCartBtn.dataset.id = product.id;
}



/* Shopping Cart View Functions */
function addShoppingCartHandlers(){
    addShoppingCartShippingHandlers();
    addShoppingCartCheckoutHandler();
}

function addShoppingCartCheckoutHandler(){
    document.querySelector("#checkoutButton").addEventListener("click", ()=>{
        clearCart();
        refreshShoppingCart();
        setView(Views.HOME);
        addToast("Checked Out! A copy of your receipt has been sent to your email.");
    });
}

function addShoppingCartShippingHandlers(){
    const shippingMethod = document.querySelector("#shippingMethod");
    const shippingCountry = document.querySelector("#shippingCountry");

    shippingMethod.addEventListener("change", ()=>{
        const method = shippingMethod.value;
        updateShippingCost(method);
    });

    shippingCountry.addEventListener("change", ()=>{
        const country = shippingCountry.value;

        switch(country){
            case "CA":
                shippingTo = ShippingCosts.CA;
                break;
            case "US":
                shippingTo = ShippingCosts.US;
                break;
            case "INT":
                shippingTo = ShippingCosts.INT;
                break;
            default:
                console.error(`Unknown Shipping Country: ${country}`);
                break;
        }

        updateShippingCost(shippingMethod.value);
    });
}

function calculateTax(amount){
    if(shippingTo == ShippingCosts.CA){
        return amount * canadianTaxRate;
    } else {
        return 0;
    }
}

function updateShippingCost(method){
    switch(method){
        case "STANDARD":
            shippingCost = shippingTo.STANDARD;
            break;
        case "EXPRESS":
            shippingCost = shippingTo.EXPRESS;
            break;
        case "PRIORITY":
            shippingCost = shippingTo.PRIORITY;
            break;
        default:
            console.error(`Unknown Shipping Method: ${method}`);
            break;
    }

    refreshShoppingCart();
}

function addToCart(productId, quantity){
    const product = products.find( (p)=>{
        return p.id === Number(productId);
    });

    if(product){
        if(quantity < 0){
            console.error(`Tried to Add Negative Amount (${quantity}) to ${product.title} in cart.`);
        } else {
            // Initialize
            if(!cart[product.id] || cart[product.id] < 0)
                cart[product.id] = 0;

            // Make sure they can't add more than we have in stock
            if((product.stock - cart[product.id] - quantity) < 0){
                addToast(`Can't add (${quantity}) "${product.title}" to cart: Amount in cart would exceed our stock (${product.stock}). You currently have (${cart[product.id]}) in your cart.`);
                return;
            }

            cart[product.id] = Number(cart[product.id]) + Number(quantity);
            addToast(`Added (${quantity}) ${product.title} to cart.`)

            // Update max you can add to cart
            productQuantity.max = product.stock - Number(cart[product.id]);
            if(productQuantity.value > productQuantity.max){
                productQuantity.value = productQuantity.max;
            }
        }
    } else {
        console.error(product);
        console.error(`No product by Product ID "${productId}" was found.`);
    }
    updateCartTotal();
}

function decrementFromCart(productId){
    if(!cart[productId] || cart[productId] === 0)
        return;

    cart[productId] = cart[productId] - 1;
    refreshShoppingCart();
    updateCartTotal();
}

function clearCart(){
    cart = {};
    updateCartTotal();
}

function refreshShoppingCart(){
    // Check if we have any items in the cart
    // Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values
    const hasNonzeroQuantity = Object.values(cart).some( (quantity)=>{ return quantity > 0; });
    if(hasNonzeroQuantity){
        // Show Shopping Cart Section
        conditionalShoppingCart.classList.remove("hidden");
        cartEmptySection.classList.add("hidden");

        // Remove Old Shopping Cart Items
        cartItemsList.replaceChildren();


        let merchandiseCost = 0;
        // Populate Shopping Cart
        for(let property in cart){
            // Make sure it's a property we assigned
            // Source: https://stackoverflow.com/questions/8312459/iterate-through-object-properties
            if(Object.prototype.hasOwnProperty.call(cart, property)){
                // Make sure there are at least 1 of these items in the cart
                if(cart[property] >= 1){
                    const item = createShoppingCartItem(property, cart[property]);
                    // Make sure we get back an shopping cart item element
                    if(item){
                        cartItemsList.appendChild(item);
                    }

                    // Add to subtotal
                    const price = products.find( (p)=>{ return p.id === Number(property); }).price;
                    const quantity = cart[property];
                    merchandiseCost += (price * quantity);
                }
            }
        }

        // Set Total Merchandise Cost
        merchandiseCost = Number.parseFloat(merchandiseCost).toFixed(2); // Round to nearest cent
        updateSummary(merchandiseCost);
    } else {
        // Hide Shopping Cart
        conditionalShoppingCart.classList.add("hidden");
        cartEmptySection.classList.remove("hidden");
    }

}

function updateSummary(merchandiseCost){
    summaryMerchandiseValue.textContent = `$${merchandiseCost}`;
        
    /* Set Shipping */
    // If total merchandise cost is over 500, shipping is free
    let tempShippingcost = shippingCost;
    if(Number(merchandiseCost) > 500)
        tempShippingcost = 0;
    tempShippingcost = Number.parseFloat(tempShippingcost).toFixed(2); // Round to nearest cent
    summaryShippingValue.textContent = `$${tempShippingcost}`;
    
    // Set Tax Cost
    let taxCost = calculateTax(merchandiseCost);
    taxCost = Number.parseFloat(taxCost).toFixed(2); // Round to nearest cent
    if(shippingTo == ShippingCosts.CA){
        summaryTaxValue.textContent = `(Canadian Rate: ${canadianTaxRate}) $${taxCost}`;
    } else {
        summaryTaxValue.textContent = `$${taxCost}`;
    }
    
    // Set Total Cost
    let total = Number(merchandiseCost) + Number(tempShippingcost) + Number(taxCost);
    total = Number.parseFloat(total).toFixed(2); // Round to nearest cent
    summaryTotalValue.textContent = `$${total}`;
}

function createShoppingCartItem(productId, quantity){
    // Get product
    const product = products.find( (p)=>{
        return p.id === Number(productId);
    });

    // Early exit if we don't have a product by the given id
    if(!product)
        return;

    const clone = cartItemTemplate.content.cloneNode(true);

    clone.querySelector(".cartItem").addEventListener("click", (e)=>{
        if(e.target.classList.contains("removeItem"))
            decrementFromCart(product.id);
    });

    const img = clone.querySelector(".itemThumbnail");
    img.src = product.thumbnail;
    img.title = product.title;
    img.alt = product.title;

    clone.querySelector(".itemTitle").textContent = product.title;
    clone.querySelector(".itemPrice").textContent = `$${product.price}`;
    clone.querySelector(".itemQuantity").textContent = quantity;
    clone.querySelector(".itemSubtotal").textContent = `$${product.price * quantity}`;

    return clone;
}



/* View Functions */
function setView(view){
    const validViews = Object.values(Views); // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/values
    if(validViews.includes(view)){
        hideViews();
        document.querySelector(`#${view}`).classList.remove("hidden");

        // If it's the cart view, refresh the shopping cart
        if(view === Views.SHOPPING_CART)
            refreshShoppingCart();
    } else {
        console.error(`${view} is an invalid view`);
    }
}

function setViewSingleProduct(productId){
    // early exit if we don't have any products
    if(products.length === 0)
        return;

    // Make sure the product id exists
    const product = products.find((p) => p.id === Number(productId));
    if(product){
        setProductDisplay(product);
        setView(Views.SINGLE_PRODUCT);
    } else {
        addToast(`Can't find Product ID "${productId}" in products`);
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
