import * as components from '@public-ui/react-legacy';

Object.entries(components).forEach(([name, component]) => {
	window[name] = component;
});
