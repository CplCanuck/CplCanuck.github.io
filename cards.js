export { setCardShelf };

/**
 * Sets the product shelf to consist of the passed array of products, displaying, at most, the passed in number
 * @param {Array} products 
 * @param {number} maxProducts 
 */
function setCardShelf(products, maxProducts, target, template){
    // Set the number of products we want to display, or less if there aren't enough products
    const numberOfProductsToDisplay = (products.length>=maxProducts)? maxProducts : products.length;

    // Wipe previous products
    target.replaceChildren();

    // Loop through products (up to specified amount)
    for(let i = 0; i < numberOfProductsToDisplay; i++){
        target.appendChild(createCard(products[i], template));
    }
}



function createCard(product, template){
    // li tag
    const li = template.content.cloneNode(true);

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