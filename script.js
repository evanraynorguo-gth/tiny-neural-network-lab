let inputs = [0.5,0.5,0.5];
let target = 0.8;
let lr = 0.03;
let autoTrain = false;
let errorHistory = [];
let h = [0,0,0];
let output = 0;

// Weights & biases
let wIH = [[Math.random(),Math.random(),Math.random()],
           [Math.random(),Math.random(),Math.random()],
           [Math.random(),Math.random(),Math.random()]];
let wHO = [Math.random(),Math.random(),Math.random()];
let bH = [Math.random(),Math.random(),Math.random()];
let bO = Math.random();

const inS = [0,1,2].map(i=>document.getElementById("inSlider"+i));
const inVal = [0,1,2].map(i=>document.getElementById("inVal"+i));
const tS = document.getElementById("tSlider");
const tVal = document.getElementById("tVal");
const inputNeurons = [0,1,2].map(i=>document.getElementById("input"+i));
const hiddenNeurons = ["h0","h1","h2"].map(id=>document.getElementById(id));
const outputN = document.getElementById("outputN");
const svg = document.getElementById("connections");
const canvas = document.getElementById("errorGraph");
const ctx = canvas.getContext("2d");
const iterDiv = document.getElementById("iterations");

let iterationSnapshots = [];

// Input sliders
inS.forEach((slider,i)=>{ slider.oninput = ()=>{ inputs[i] = parseFloat(slider.value); inVal[i].textContent = inputs[i].toFixed(2); updateVisual(); }});
tS.oninput = ()=>{ target=parseFloat(tS.value); tVal.textContent=target.toFixed(2); }

function sigmoid(x){ return 1/(1+Math.exp(-x)); }
function dSig(y){ return y*(1-y); }

function trainStep(){
    for(let i=0;i<3;i++) h[i] = sigmoid(inputs[0]*wIH[0][i]+inputs[1]*wIH[1][i]+inputs[2]*wIH[2][i]+bH[i]);
    output = sigmoid(h[0]*wHO[0]+h[1]*wHO[1]+h[2]*wHO[2]+bO);

    let error = target-output;
    errorHistory.push(error);

    let dO = error*dSig(output);
    for(let i=0;i<3;i++){
        let dH = dO*wHO[i]*dSig(h[i]);
        wHO[i] += lr*dO*h[i];
        for(let j=0;j<3;j++) wIH[j][i] += lr*dH*inputs[j];
        bH[i] += lr*dH;
    }
    bO += lr*dO;

    storeSnapshot();
    updateVisual();
    drawGraph();
}

// Auto train
function toggleAutoTrain(){ autoTrain=!autoTrain; if(autoTrain){ autoLoop(); } }
function autoLoop(){ if(autoTrain){ trainStep(); setTimeout(autoLoop,30); } }

function updateVisual(){
    inputNeurons.forEach((n,i)=>{ n.style.left="50px"; n.style.top=(80+i*100)+"px"; n.style.background=`rgba(0,120,255,0.8)`; n.innerHTML=inputs[i].toFixed(2); });
    hiddenNeurons.forEach((n,i)=>{ n.style.left="420px"; n.style.top=(80+i*100)+"px"; n.style.background=`rgba(76,175,80,${h[i]})`; n.innerHTML=h[i].toFixed(2); n.classList.add("glow"); n.style.transform=`scale(${1+0.3*h[i]})`; });
    outputN.style.left="800px"; outputN.style.top="145px"; outputN.style.background=`rgba(229,57,53,${output})`; outputN.innerHTML=output.toFixed(2); outputN.classList.add("glow"); outputN.style.transform=`scale(${1+0.3*output})`;
    drawLines();
}

function drawLines(){
    svg.innerHTML="";
    document.querySelectorAll(".weightLabel").forEach(l=>l.remove());
    hiddenNeurons.forEach((hN,i)=>{
        inputNeurons.forEach((inN,j)=> drawLineWithWeight(inN,hN,wIH[j][i]));
        drawLineWithWeight(hN,outputN,wHO[i]);
    });
}

function drawLineWithWeight(a,b,weight){
    const rectA = a.getBoundingClientRect();
    const rectB = b.getBoundingClientRect();
    const rNet = document.getElementById("network").getBoundingClientRect();
    const x1 = rectA.left - rNet.left + rectA.width/2;
    const y1 = rectA.top - rNet.top + rectA.height/2;
    const x2 = rectB.left - rNet.left + rectB.width/2;
    const y2 = rectB.top - rNet.top + rectB.height/2;

    const line = document.createElementNS("http://www.w3.org/2000/svg","line");
    line.setAttribute("x1",x1); line.setAttribute("y1",y1);
    line.setAttribute("x2",x2); line.setAttribute("y2",y2);
    line.setAttribute("stroke-width",2+Math.abs(weight)*4);
    line.setAttribute("stroke",weight>0?"rgba(0,150,0,0.6)":"rgba(200,0,0,0.6)");
    line.setAttribute("stroke-linecap","round");
    svg.appendChild(line);

    const label = document.createElement("div");
    label.className = "weightLabel";
    label.textContent = weight.toFixed(2);
    label.style.left = ((x1+x2)/2 - 12) + "px";
    label.style.top = ((y1+y2)/2 - 10) + "px";
    document.getElementById("network").appendChild(label);
}

function drawGraph(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.beginPath();
    ctx.moveTo(0,canvas.height/2);
    for(let i=0;i<errorHistory.length;i++){
        let x = (i/errorHistory.length)*canvas.width;
        let y = canvas.height/2 - errorHistory[i]*150;
        ctx.lineTo(x,y);
    }
    ctx.strokeStyle="red";
    ctx.lineWidth=2;
    ctx.stroke();
}

function storeSnapshot(){
    iterationSnapshots.push({
        inputs:[...inputs],
        hidden:[...h],
        output: output,
        wIH: wIH.map(a=>[...a]),
        wHO: [...wHO]
    });
}

document.getElementById("iterBtn").onclick = ()=>{
    iterDiv.innerHTML="";
    iterationSnapshots.forEach((snap,i)=>{
        const div = document.createElement("div"); div.className="iteration";
        const positions = {in:[[10,50],[10,90],[10,130]],h:[[80,50],[80,90],[80,130]],out:[[150,90]]};
        snap.inputs.forEach((val,j)=>{
            const n = document.createElement("div"); n.className="neuron"; n.style.left=positions.in[j][0]+"px"; n.style.top=positions.in[j][1]+"px"; n.style.background=`rgba(0,120,255,0.8)`; n.textContent=val.toFixed(2); div.appendChild(n);
        });
        snap.hidden.forEach((val,j)=>{
            const n = document.createElement("div"); n.className="neuron"; n.style.left=positions.h[j][0]+"px"; n.style.top=positions.h[j][1]+"px"; n.style.background=`rgba(76,175,80,${val})`; n.textContent=val.toFixed(2); div.appendChild(n);
        });
        snap.wHO.forEach((w,j)=>{
            const line = document.createElement("div"); line.className="line"; line.style.left=positions.h[j][0]+10+"px"; line.style.top=positions.h[j][1]+10+"px"; 
            const dx = positions.out[0][0]-positions.h[j][0]-10;
            const dy = positions.out[0][1]-positions.h[j][1]-10;
            const angle = Math.atan2(dy,dx)*180/Math.PI;
            line.style.width=Math.hypot(dx,dy)+"px";
            line.style.transform=`rotate(${angle}deg)`;
            line.style.background=w>0?"green":"red";
            div.appendChild(line);

            const lbl = document.createElement("div"); lbl.className="weightLabel"; lbl.style.left=(positions.h[j][0]+positions.out[0][0])/2+"px"; lbl.style.top=(positions.h[j][1]+positions.out[0][1])/2+"px"; lbl.textContent=w.toFixed(2); div.appendChild(lbl);
        });
        const outN = document.createElement("div"); outN.className="neuron"; outN.style.left=positions.out[0][0]+"px"; outN.style.top=positions.out[0][1]+"px"; outN.style.background=`rgba(229,57,53,${snap.output})`; outN.textContent=snap.output.toFixed(2); div.appendChild(outN);
        iterDiv.appendChild(div);
    });
}

updateVisual();
drawGraph();
document.getElementById("trainBtn").onclick = trainStep;
document.getElementById("playBtn").onclick = toggleAutoTrain;
