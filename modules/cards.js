export { setCardShelf, setLoadingCards, clearCardShelf };

/**
 * Sets the product shelf to consist of the passed array of products, displaying, at most, the passed in number
 * @param {Array} products 
 * @param {number} maxLength 
 */
function setCardShelf(products, maxLength, target, template){
    // Set the number of products we want to display, or less if there aren't enough products
    const numberOfProductsToDisplay = (products.length>=maxLength)? maxLength : products.length;

    // Wipe previous products
    target.replaceChildren();

    // Loop through products (up to specified amount)
    for(let i = 0; i < numberOfProductsToDisplay; i++){
        target.appendChild(createCard(products[i], template));
    }
}



function setLoadingCards(maxLength, target, template){
    // Wipe previous products
    target.replaceChildren();

    // Loop through products (up to specified amount)
    for(let i = 0; i < maxLength; i++){
        target.appendChild(template.content.cloneNode(true));
    }
}



function clearCardShelf(target){
    target.replaceChildren();
}



function createCard(product, template){
    // li tag
    const li = template.content.cloneNode(true);

    // img tag
    const img = li.querySelector("img");
    img.src = product.thumbnail;
    img.title = product.title;
    img.alt = product.title;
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