<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
	page {
		background: linear-gradient(180deg, rgba(242, 247, 255, 0.92), rgba(233, 243, 255, 0.96));
		color: #1f3752;
	}

	view,
	text,
	button,
	input,
	textarea {
		box-sizing: border-box;
	}

	button::after {
		border: none;
	}
</style>
