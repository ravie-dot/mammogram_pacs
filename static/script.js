
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

let image = new Image();
let filename = "";

let points = [];
let undoStack = [];
let redoStack = [];

let tool = "draw";
let scale = 1;

// ---------------- STATUS MESSAGE ----------------
function show(msg){
    document.getElementById("msg").innerText = msg;
}

// ---------------- LOGIN ----------------
function login(){

let u = document.getElementById("user").value;
let p = document.getElementById("pass").value;

if(!u || !p){
show("Fill all fields");
return;
}

fetch("/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
username:u,
password:p
})
})
.then(r=>r.json())
.then(d=>{

show(d.msg);

if(d.status==="success"){
document.getElementById("login").style.display="none";
document.getElementById("app").style.display="block";
}

})
.catch(()=>show("Server error"));

}

// ---------------- REGISTER ----------------
function register(){

let u = document.getElementById("user").value;
let e = document.getElementById("email").value;
let p = document.getElementById("pass").value;

if(!u || !e || !p){
show("Fill all fields");
return;
}

fetch("/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
username:u,
email:e,
password:p
})
})
.then(r=>r.json())
.then(d=>{
show(d.msg);
});

}

// ---------------- UPLOAD IMAGE ----------------
function uploadImage(){

let file = document.getElementById("file").files[0];

if(!file){
alert("Select file");
return;
}

let fd = new FormData();
fd.append("file",file);

fetch("/upload",{
method:"POST",
body:fd
})
.then(r=>r.json())
.then(d=>{

filename = d.filename;
image.src = d.url;

image.onload = ()=>{
fitImage();
};

points = [];
draw();

});

}

// ---------------- FIT IMAGE ----------------
function fitImage(){

canvas.width = window.innerWidth * 0.65;
canvas.height = window.innerHeight * 0.85;

scale = Math.min(
canvas.width / image.width,
canvas.height / image.height
);

draw();

}

// ---------------- MAIN DRAW FUNCTION ----------------
function draw(){

ctx.clearRect(0,0,canvas.width,canvas.height);

// draw image
if(image.src){

ctx.drawImage(
image,
0,
0,
image.width * scale,
image.height * scale
);

}

// ---------------- POLYGON ----------------
if(points.length > 0){

ctx.beginPath();

points.forEach((p,i)=>{

let x = p[0] * scale;
let y = p[1] * scale;

if(i === 0){
ctx.moveTo(x,y);
}else{
ctx.lineTo(x,y);
}

});

// CLOSE POLYGON
ctx.closePath();
ctx.strokeStyle = "cyan";
ctx.lineWidth = 2;
ctx.stroke();

}

// ---------------- POINTS + NUMBERING ----------------
points.forEach((p,i)=>{

let x = p[0] * scale;
let y = p[1] * scale;

// point circle
ctx.fillStyle = "red";
ctx.beginPath();
ctx.arc(x,y,4,0,Math.PI*2);
ctx.fill();

// number label
ctx.fillStyle = "white";
ctx.font = "14px Arial";
ctx.fillText(i+1, x + 6, y - 6);

});

updateCoords();

}

// ---------------- CLICK TO ADD POINT ----------------
canvas.addEventListener("click",(e)=>{

let rect = canvas.getBoundingClientRect();

let x = (e.clientX - rect.left) / scale;
let y = (e.clientY - rect.top) / scale;

if(tool === "draw"){

undoStack.push([...points]);
points.push([x,y]);
redoStack = [];

draw();

}

if(tool === "erase"){

points.pop();
draw();

}

});

// ---------------- NEXT IMAGE ----------------
function nextImage(){

fetch("/next")
.then(r=>r.json())
.then(d=>{

filename = d.filename;
image.src = d.url;

points = [];
draw();

});

}

// ---------------- PREV IMAGE ----------------
function prevImage(){

fetch("/prev")
.then(r=>r.json())
.then(d=>{

filename = d.filename;
image.src = d.url;

points = [];
draw();

});

}

// ---------------- SAVE ANNOTATION ----------------
function saveAnnotation(){

fetch("/save",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
points:points,
filename:filename
})
})
.then(r=>r.json())
.then(d=>{
alert("Saved successfully");
});

}

// ---------------- UNDO ----------------
function undo(){

if(undoStack.length > 0){
redoStack.push([...points]);
points = undoStack.pop();
draw();
}

}

// ---------------- REDO ----------------
function redo(){

if(redoStack.length > 0){
undoStack.push([...points]);
points = redoStack.pop();
draw();
}

}

// ---------------- COORDINATES PANEL ----------------
function updateCoords(){

let box = document.getElementById("coords");

box.innerHTML = points.map((p,i)=>
`${i+1}: ${p[0].toFixed(2)}, ${p[1].toFixed(2)}`
).join("<br>");

}