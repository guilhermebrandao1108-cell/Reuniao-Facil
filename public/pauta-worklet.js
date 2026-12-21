class PautaCapture extends AudioWorkletProcessor {
 constructor(){
   super();this.buf=new Float32Array(128000);this.i=0;this.tick=0;this.power=0;this.quiet=0;this.started=false;this.stopped=false;
   this.port.onmessage=e=>{if(e.data==='finish'&&!this.stopped){this.stopped=true;this.emit(false);this.port.postMessage({end:true})}}
 }
 emit(more){
   if(this.started){
     const data=this.buf.slice(0,this.i);this.port.postMessage({data,more},[data.buffer])
   }
   this.i=0;this.started=more;this.quiet=0
 }
 process(inputs,outputs){
   outputs[0][0].fill(0);if(this.stopped)return false;
   const line=inputs[0]?.[0];if(!line)return true;
   for(const x of line){
    this.buf[this.i++]=x;this.power+=x*x;
    if(this.i%1600!==0)continue;
    const hot=this.power/1600>0.000016;
    this.port.postMessage({tick:this.tick++,hot});this.power=0;
    if(hot){this.started=true;this.quiet=0}else this.quiet++;
    if(!this.started&&this.i>=4800){this.buf.copyWithin(0,1600,4800);this.i=3200}
    else if(this.started&&this.quiet>=6)this.emit(false);
    else if(this.i===this.buf.length)this.emit(true)
   }
   return true
 }
}
registerProcessor('pauta-capture',PautaCapture);
