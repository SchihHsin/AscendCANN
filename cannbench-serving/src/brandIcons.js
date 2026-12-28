// Use the same local artwork in HTML and exported canvas labels.
import ascend from './ascend-mark.svg?inline'
import nvidia from '@lobehub/icons-static-svg/icons/nvidia-color.svg?inline'
import vllm from '@lobehub/icons-static-svg/icons/vllm-color.svg?inline'

export const vendorMarks={ascend,nvidia}
const engineMarks={'vLLM':vllm,'Dynamo-vLLM':vllm}
export function marks(config){
  return [vendorMarks[config.vendor],engineMarks[config.engine]]
}
const images=new Map()
export function chartMark(src){
  if(!src) return null
  if(!images.has(src)){
    const img=new Image()
    img.src=src
    images.set(src,img)
  }
  return images.get(src)
}
