import SvgIcon from '@/components/svgIcon/index'// svg component

export function registerSvgIcons(app) {
    app.component('svg-icon', SvgIcon)

    const req = require.context('./svg', false, /\.svg$/)
    const requireAll = requireContext => requireContext.keys().map(requireContext)
    requireAll(req)
}