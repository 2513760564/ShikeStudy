// 原生能力：小程序使用 chooseMedia + 文件系统；App 使用 chooseImage + saveFile；H5 使用浏览器选图。
export function choosePhoto() {
  return new Promise((resolve,reject)=>{
    const fail=e=>reject(new Error(String(e.errMsg||'').includes('cancel')?'已取消选择':'无法选择图片，请检查相机或相册权限'))
    // #ifdef MP-WEIXIN
    uni.chooseMedia({count:1,mediaType:['image'],sizeType:['compressed'],sourceType:['album','camera'],
      success:r=>resolve(r.tempFiles[0].tempFilePath),fail})
    // #endif
    // #ifndef MP-WEIXIN
    uni.chooseImage({count:1,sizeType:['compressed'],sourceType:['album','camera'],
      success:r=>resolve(r.tempFilePaths[0]),fail})
    // #endif
  })
}
export function persistPhoto(path) {
  return new Promise((resolve,reject)=>{
    // #ifdef H5
    // H5 blob 地址刷新会失效，转为 data URL 后存入业务数据；限制大小防止缓存迅速耗尽。
    fetch(path).then(r=>r.blob()).then(blob=>{
      if(blob.size>700*1024) throw new Error('网页端图片需小于700KB，请选择较小图片')
      const reader=new FileReader()
      reader.onload=()=>resolve(reader.result)
      reader.onerror=()=>reject(new Error('图片读取失败'))
      reader.readAsDataURL(blob)
    }).catch(reject)
    // #endif
    // #ifdef MP-WEIXIN
    uni.getFileSystemManager().saveFile({tempFilePath:path,success:r=>resolve(r.savedFilePath),
      fail:()=>reject(new Error('无法保存图片，请检查小程序本地空间'))})
    // #endif
    // #ifdef APP-PLUS
    uni.saveFile({tempFilePath:path,success:r=>resolve(r.savedFilePath),fail:()=>reject(new Error('无法保存图片，请检查设备存储空间'))})
    // #endif
  })
}
export function removePhoto(path) {
  if (!path || path.startsWith('data:')) return
  // #ifdef MP-WEIXIN
  uni.getFileSystemManager().unlink({filePath:path,fail:()=>{}})
  // #endif
  // #ifdef APP-PLUS
  uni.removeSavedFile({filePath:path,fail:()=>{}})
  // #endif
}
