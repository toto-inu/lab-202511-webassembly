/** Exported memory */
export declare const memory: WebAssembly.Memory;
// Exported runtime interface
export declare function __new(size: number, id: number): number;
export declare function __pin(ptr: number): number;
export declare function __unpin(ptr: number): void;
export declare function __collect(): void;
export declare const __rtti_base: number;
/**
 * assembly/index/init
 * @param count `i32`
 * @param w `f64`
 * @param h `f64`
 */
export declare function init(count: number, w: number, h: number): void;
/**
 * assembly/index/updateMousePosition
 * @param x `f64`
 * @param y `f64`
 */
export declare function updateMousePosition(x: number, y: number): void;
/**
 * assembly/index/update
 */
export declare function update(): void;
/**
 * assembly/index/getBufferPointer
 * @returns `usize`
 */
export declare function getBufferPointer(): number;
/**
 * assembly/index/resize
 * @param w `f64`
 * @param h `f64`
 */
export declare function resize(w: number, h: number): void;
/**
 * assembly/index/setParticleCount
 * @param count `i32`
 */
export declare function setParticleCount(count: number): void;
/**
 * assembly/index/getParticleCount
 * @returns `i32`
 */
export declare function getParticleCount(): number;
