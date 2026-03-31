// utils/request.js
import config from '@/config/config'

// 获取当前环境
const env = process.env.NODE_ENV === 'development' ? 'dev' : 'prod'
const baseUrl = config[env].baseUrl

// 判断是否是完整URL
const isFullUrl = (url) => {
	return /^http?:\/\//.test(url)
}

// 获取完整的URL（修复：添加这个函数）
const getFullUrl = (url) => {
	if (isFullUrl(url)) {
		return url
	}
	return baseUrl + url
}

// 封装 uni.request
export const request = (options) => {
	return new Promise((resolve, reject) => {
		// 处理 URL
		let url = options.url
		if (!url.startsWith('http')) {
			url = baseUrl + url
		}

		uni.request({
			url,
			method: options.method || 'GET',
			data: options.data || {},
			header: {
				'Content-Type': 'application/json',
				...options.headers
			},
			success: (res) => {
				if (res.statusCode === 200) {
					resolve(res.data)
				} else {
					const msg = res.data && (res.data.msg || res.data.message)
					reject(new Error(msg || `请求失败: ${res.statusCode}`))
				}
			},
			fail: (error) => {
				reject(error)
			}
		})
	})
}

// GET 请求
export const get = (url, data = {}, options = {}) => {
	return request({
		url,
		method: 'GET',
		data,
		...options
	})
}

// POST 请求
export const post = (url, data = {}, options = {}) => {
	return request({
		url,
		method: 'POST',
		data,
		...options
	})
}

// PUT 请求
export const put = (url, data = {}, options = {}) => {
	return request({
		url,
		method: 'PUT',
		data,
		...options
	})
}

// PATCH 请求
export const patch = (url, data = {}, options = {}) => {
	return request({
		url,
		method: 'PATCH',
		data,
		...options
	})
}
// DELETE 请求
export const del = (url, data = {}, options = {}) => {
	return request({
		url,
		method: 'DELETE',
		data,
		...options
	})
}

// HEAD 请求
export const head = (url, options = {}) => {
	return request({
		url,
		method: 'HEAD',
		...options
	})
}
// OPTIONS 请求
export const options = (url, options = {}) => {
	return request({
		url,
		method: 'OPTIONS',
		...options
	})
}
// 上传文件
export const uploadFile = (url, filePath, formData = {}, options = {}) => {
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: getFullUrl(url),
			filePath,
			name: options.name || 'file',
			formData,
			header: {
				'Content-Type': 'multipart/form-data',
				...options.headers
			},
			success: (res) => {
				if (res.statusCode === 200) {
					try {
						const data = JSON.parse(res.data)
						resolve(data)
					} catch (e) {
						resolve(res.data)
					}
				} else {
					reject(new Error(`上传失败: ${res.statusCode}`))
				}
			},
			fail: (error) => {
				reject(error)
			}
		})
	})
}
