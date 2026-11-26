import data from './data/data-minifed.json' with { type: 'json' };
const products = data.products

document.addEventListener("DOMContentLoaded", main);

function main(){
    // Set the number of products we want to display, or less if there aren't enough products
    const numberOfProductsToDisplay = (products.length>=20)? 20 : products.length;

    // Get node to insert under
    const productShelf = document.querySelector("ul#productShelf");
    const productCardTemplate = document.querySelector("template#productCard");

    // Loop through products (up to specified amount)
    for(let i = 0; i < numberOfProductsToDisplay; i++){
        productShelf.appendChild(createCard(products[i]));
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
   
}