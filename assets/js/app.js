const cl = console.log;

const ProductForm = document.getElementById('ProductForm')
const productcontainer = document.getElementById('productcontainer')
const proidcontrol = document.getElementById('proid')
const titlecontrol = document.getElementById('title')
const pricecontrol = document.getElementById('price')
const descriptioncontrol = document.getElementById('description')
const categorycontrol = document.getElementById('category')
const imagecontrol = document.getElementById('image')
const addprobtn = document.getElementById('addprobtn')
const Updateprobtn = document.getElementById('Updateprobtn')
const spinner = document.getElementById('spinner')


const BASE_URL = `https://fakestoreapi.com`
const PRODUCT_URL = `https://fakestoreapi.com/products`

function snacbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}
let ProductArr = []

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}


function MakeApiCall(method_name, apiurl, msgbody = null, cbfunc) {
    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open(method_name, apiurl, true)
    xhr.send(msgbody)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            if (method_name === 'POST') {
                let ProductArr = { ...JSON.parse(msgbody), ...res }
                cbfunc(ProductArr)
                return
            }
            if (method_name === 'PATCH') {
                return cbfunc(JSON.parse(msgbody))

            }
            cbfunc(res)
            togglespinner()
        } else {
            togglespinner()
            snacbar('something Went Wrong!!!')
        }
    }
}


function createprocards(arr) {
    let ProductArr = arr
    cl(ProductArr)
    let result = '';
    for (let i = ProductArr.length - 1; i >= 0; i--) {
        result += `<div class="col-md-4 col-lg-3 mb-4" id="${ProductArr[i].id}">
            <div class="card h-100 shadow-sm border-0 rounded-4">
                <img src="${ProductArr[i].image}" class="card-img-top" style="height:200px; object-fit:cover;">
                <div class="card-body d-flex flex-column">
                    <h5>${ProductArr[i].title}</h5>
                    <p class="text-muted small">${ProductArr[i].description}</p>
                    <div class="mt-auto">
                        <h6 class="text-primary">₹ ${ProductArr[i].price}</h6>
                    </div>
                </div>
                 <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
            </div>
        </div>`


    }
    productcontainer.innerHTML = result;
}
MakeApiCall("GET", PRODUCT_URL, null, createprocards)



//create

function onproductsubmit(eve) {
    eve.preventDefault()
    let pro_obj = {
        title: titlecontrol.value,
        price: pricecontrol.value,
        description: descriptioncontrol.value,
        category: categorycontrol.value,
        image: imagecontrol.value
    }

    ProductForm.reset()

    MakeApiCall("POST", PRODUCT_URL, JSON.stringify(pro_obj), submitpro)

    function submitpro(obj) {
        let col = document.createElement('div')
        col.className = 'col-md-4 col-lg-3 mb-4'
        col.id = obj.id
        col.innerHTML = `<div class="card h-100 shadow-sm border-0 rounded-4">
                <img src="${obj.image}" class="card-img-top" style="height:200px; object-fit:cover;">
                <div class="card-body d-flex flex-column">
                    <h5>${obj.title}</h5>
                    <p class="text-muted small">${obj.description}</p>
                    <div class="mt-auto">
                        <h6 class="text-primary">₹ ${obj.price}</h6>
                    </div>
                </div>
                 <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
            </div>`

        productcontainer.prepend(col)
        togglespinner()
        snacbar(`The New product With Id ${obj.id} Is Added Successfully !!`, 'success')
    }
}

function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${PRODUCT_URL}/${EDIT_ID}`

    MakeApiCall("GET", EDIT_URL, null, patchdata)

    function patchdata(obj) {
        titlecontrol.value = obj.title
        pricecontrol.value = obj.price
        descriptioncontrol.value = obj.description
        categorycontrol.value = obj.category
        imagecontrol.value = obj.image

        Updateprobtn.classList.remove('d-none')
        addprobtn.classList.add('d-none')

    }
}

function onproupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${PRODUCT_URL}/${UPDATE_ID}`
    let UPDATED_OBJ = {
        id: UPDATE_ID,
        title: titlecontrol.value,
        price: pricecontrol.value,
        description: descriptioncontrol.value,
        category: categorycontrol.value,
        image: imagecontrol.value

    }

    MakeApiCall("PATCH", UPDATE_URL, JSON.stringify(UPDATED_OBJ), updatepro)

    function updatepro(obj) {
        cl(obj)
        ProductForm.reset()
        let col = document.getElementById(obj.id)
        let img = col.querySelector('img').src = obj.image
        let h5 = col.querySelector('.card-body h5').innerText = obj.title
        let p = col.querySelector('.card-body p').innerText = obj.description
        let h6 = col.querySelector('.card-body h6').innerText = obj.price

        Updateprobtn.classList.add('d-none')
        addprobtn.classList.remove('d-none')

        togglespinner()
        snacbar(`The New product with id ${obj.id} is Updated Successfully !!! `, 'success')


    }

}

function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id
    localStorage.setItem('REMOVE_ID', REMOVE_ID)


    Swal.fire({
        title: "Are You Sure Do You Want To Delete This?",
        showCancelButton: true,
        confirmButtonText: "remove",

    }).then((result) => {
        if (result.isConfirmed) {
            let REMOVE_URL = `${PRODUCT_URL}/${REMOVE_ID}`

            MakeApiCall("DELETE", REMOVE_URL, null, deletecard)

        }
    });

    function deletecard(obj) {
        let REMOVE_ID = localStorage.getItem('REMOVE_ID')
        localStorage.removeItem('REMOVE_ID')
        let card = document.getElementById(REMOVE_ID)
        card.remove()
        snacbar(`the product with id ${REMOVE_ID}is removed successfully !!!`, 'success')


    }

}
ProductForm.addEventListener('submit', onproductsubmit)
Updateprobtn.addEventListener('click', onproupdate)