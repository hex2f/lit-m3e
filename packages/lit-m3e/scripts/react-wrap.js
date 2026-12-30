'use client';
import { createElement, useImperativeHandle, useLayoutEffect, useRef } from 'react';

const isObject = (value) => value !== null && /object|function/.test(typeof value);
const REACT = new Set(['children', 'style', 'dangerouslySetInnerHTML']);

// React has own plans for `onClose` and `onChange`. In lower case they are plain listeners.
//
// `valueStart` is the attribute `value-start`, which is the only name that means something on a
// server. Objects and functions can only be properties.
export const wrap = (tag, name, events, attributes) => {
  const Component = ({ ref, ...props }) => {
    const element = useRef(null);
    // The elements add their role and so on before React takes over what a server has rendered.
    const own = { suppressHydrationWarning: true };
    for (const key in props) {
      const value = props[key];
      own[events[key] ?? ((!isObject(value) && attributes[key]) || key)] = value;
    }
    own.ref = element;
    // React leaves these out when it takes over.
    useLayoutEffect(() => {
      for (const key in props) {
        if (isObject(props[key]) && !REACT.has(key) && key in element.current) {
          element.current[key] = props[key];
        }
      }
    }, []);
    useImperativeHandle(ref, () => element.current, []);
    return createElement(tag, own);
  };
  Component.displayName = name;
  return Component;
};
