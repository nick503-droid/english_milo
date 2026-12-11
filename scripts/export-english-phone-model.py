from pathlib import Path
import torch,json
from transformers import Wav2Vec2ForCTC
from onnxruntime.quantization import quantize_dynamic,QuantType
root=Path(__file__).resolve().parent.parent;directory=root/'tmp/english-phone-model'
torch.set_num_threads(4)
model=Wav2Vec2ForCTC.from_pretrained(str(directory),attn_implementation='eager',local_files_only=True).eval()
class Wrapper(torch.nn.Module):
 def __init__(self):
  super().__init__();self.model=model
 def forward(self,input_values):return self.model(input_values).logits
path=directory/'model.onnx'
if not path.exists():
 with torch.no_grad():torch.onnx.export(Wrapper(),(torch.randn(1,16000),),str(path),input_names=['input_values'],output_names=['logits'],dynamic_axes={'input_values':{0:'batch',1:'samples'},'logits':{0:'batch',1:'frames'}},opset_version=17,dynamo=False)
print('exported',path.stat().st_size,flush=True)
quantize_dynamic(str(path),str(directory/'model_int8.onnx'),weight_type=QuantType.QUInt8,op_types_to_quantize=['MatMul'])
print('quantized',(directory/'model_int8.onnx').stat().st_size,flush=True)
