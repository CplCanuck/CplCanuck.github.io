export { setCache, getCache, isCached, delCache, flushCache };

function setCache(key, value){
    localStorage.setItem(`${key}`, JSON.stringify(value));

    return (localStorage.getItem(`${key}`))? true : false;
}

function getCache(key){
    const result = localStorage.getItem(`${key}`);
    if(result !== null){
        return JSON.parse(localStorage.getItem(`${key}`)) 
    } else {
        return result;
    }
}

function isCached(key){
    const result = localStorage.getItem(`${key}`);
    if(result !== null){
        return true;
    } else {
        return false;
    }
}

function delCache(key){
    const result = localStorage.getItem(`${key}`);
    localStorage.removeItem(`${key}`);

    return result;
}

function flushCache(){
    localStorage.clear();
}

function test(){
    /* cache testing */
    const testArray = [1, 2, 3, 4, 5, 6, 7];
    console.log(`setCache("test", 42): ${setCache("test", 42)}`);
    console.log(`getCache("test2"): ${getCache("test2")}`);
    console.log(`getCache("test"): ${getCache("test")}`);
    console.log(`delCache("test"): ${delCache("test")}`);
    console.log(`delCache("test"): ${delCache("test")}`);
    console.log("-=-= Test flush =-=-")
    console.log(`setCache("test", testArray): ${setCache("test", testArray)}`);
    console.log(`getCache("test"): ${getCache("test")}`);
    getCache("test").forEach(element => {
        console.log(element);
    });
    flushCache();
    console.log(`getCache("test"): ${getCache("test")}`);
}