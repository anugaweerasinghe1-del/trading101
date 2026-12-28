import {Link as RouterLink,type LinkProps} from 'react-router-dom';
export {BrowserRouter,useLocation} from 'react-router-dom';
// The article remains server-rendered; destinations must load their full pages.
export function Link(props:LinkProps){return <RouterLink {...props} reloadDocument/>}
