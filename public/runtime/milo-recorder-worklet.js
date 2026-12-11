class MiloPcmRecorder extends AudioWorkletProcessor {
 constructor(){super();this.samples=new Float32Array(2048);this.position=0;this.port.onmessage=event=>{if(event.data==='flush'){if(this.position)this.send();this.port.postMessage({flushed:true})}}}
 send(){const samples=this.samples.slice(0,this.position);this.port.postMessage({samples},[samples.buffer]);this.position=0}
 process(inputs,outputs){const input=inputs[0]?.[0];if(input){let start=0;while(start<input.length){const count=Math.min(input.length-start,this.samples.length-this.position);this.samples.set(input.subarray(start,start+count),this.position);this.position+=count;start+=count;if(this.position===this.samples.length)this.send()}}for(const output of outputs)for(const channel of output)channel.fill(0);return true}
}
registerProcessor('milo-pcm-recorder',MiloPcmRecorder)
