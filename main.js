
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
        setCardShelf(myProducts, myProducts.length);
    })
    .catch( err => console.error(err)); // Print to console for now - TODO


/**
 * Sets the product shelf to consist of the passed array of products, displaying, at most, the passed in number
 * @param {Array} products 
 * @param {number} maxProducts 
 */
function setCardShelf(products, maxProducts){
    // Set the number of products we want to display, or less if there aren't enough products
    const numberOfProductsToDisplay = (products.length>=maxProducts)? maxProducts : products.length;

    // Wipe previous products
    productShelf.replaceChildren();

    // Loop through products (up to specified amount)
    for(let i = 0; i < numberOfProductsToDisplay; i++){
        productShelf.appendChild(createCard(products[i]));
    }
}



function createCard(product){
    // li tag
    const li = productCardTemplate.content.cloneNode(true);

    // img tag
    const img = li.querySelector("img");
    img.src = product.thumbnail;
    img.addEventListener("click", (e)=>{ onImgClick(product); });

    // p tag - title
    li.querySelector("p.cardTitle").textContent = product.title;

    // p tag - price
    li.querySelector("p.cardPrice").textContent = "$" + product.price;

    // button tag
    const btn = li.querySelector("button");
    btn.addEventListener("click", (e)=>{ onButtonClick(product); });

    return li;
}



function onButtonClick(product){
    alert(`Product ID: ${product.id} - Title: ${product.title}`);
}



function onImgClick(product){
    alert(`Product ID: ${product.id}`);
}

});
