// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

jest.mock("framer-motion", () => {
    const React = require("react");
    const blockedProps = new Set([
        "initial",
        "animate",
        "transition",
        "whileInView",
        "whileHover",
        "viewport",
    ]);

    const createMock = (tag) =>
        React.forwardRef(({ children, ...props }, ref) => {
            const safeProps = Object.fromEntries(
                Object.entries(props).filter(([key]) => !blockedProps.has(key))
            );
            return React.createElement(tag, { ...safeProps, ref }, children);
        });

    return {
        motion: new Proxy(
            {},
            {
                get: (_, key) => createMock(key),
            }
        ),
    };
});
