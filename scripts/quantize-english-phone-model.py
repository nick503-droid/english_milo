from pathlib import Path
import onnx
from onnxruntime.quantization.matmul_nbits_quantizer import MatMulNBitsQuantizer,DefaultWeightOnlyQuantConfig
directory=Path(__file__).resolve().parent.parent/'tmp/english-phone-model'
model=onnx.load(str(directory/'model.onnx'))
config=DefaultWeightOnlyQuantConfig(block_size=32,is_symmetric=True,bits=4,op_types_to_quantize=('MatMul',))
quantizer=MatMulNBitsQuantizer(model,algo_config=config)
quantizer.process()
quantizer.model.save_model_to_file(str(directory/'model_q4.onnx'),use_external_data_format=False)
print((directory/'model_q4.onnx').stat().st_size,flush=True)
