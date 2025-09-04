function validateName(name){
    return name && name.trim().length > 0;
}

function validateMobile(mobNum){
    mobNum=mobNum.replace(/^\+91/,''); 
    return /^[0-9]{10}$/.test(mobNum);
}

function validatePAN(panNum){
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panNum);
}

module.exports = {
    validateName,
    validateMobile,
    validatePAN
};