import React from "react";
/** JSON value types allowed inside data payloads */
export type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
export interface JsonObject {
    [key: string]: JsonValue;
}
export type ExitError = {
    code: number;
    message?: string;
};
/**
 * ScribeUp component properties
 */
export interface ScribeUpProps {
    url: string;
    productName?: string;
    enableBackButton?: boolean;
    onExit?: (error: ExitError | null, data: JsonObject | null) => void;
    onEvent?: (data: JsonObject) => void;
}
/**
 * ScribeUp Component
 *
 * Presents the native UI on mount and wires callbacks via device events.
 * Safe against modules that don't implement addListener/removeListeners.
 */
declare class ScribeUp extends React.Component<ScribeUpProps> {
    private emitter?;
    private exitSub?;
    private eventSub?;
    private didExit;
    componentDidMount(): void;
    componentWillUnmount(): void;
    private present;
    render(): any;
}
export default ScribeUp;
