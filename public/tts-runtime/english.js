var Rn=Object.defineProperty;var Ln=(e)=>e;function In(e,t){this[e]=Ln.bind(null,t)}var Cn=(e,t)=>{for(var s in t)Rn(e,s,{get:t[s],enumerable:!0,configurable:!0,set:In.bind(t,s)})};var Z=(e,t,s)=>()=>{if(e)try{t=e(e=0)}catch(n){s=[n]}if(s)throw s[0];return t};var z,pe,ee,H,Y;var ne=Z(()=>{z={JS_EVAL_TYPE_GLOBAL:0,JS_EVAL_TYPE_MODULE:1,JS_EVAL_TYPE_DIRECT:2,JS_EVAL_TYPE_INDIRECT:3,JS_EVAL_TYPE_MASK:3,JS_EVAL_FLAG_STRICT:8,JS_EVAL_FLAG_STRIP:16,JS_EVAL_FLAG_COMPILE_ONLY:32,JS_EVAL_FLAG_BACKTRACE_BARRIER:64},pe={BaseObjects:1,Date:2,Eval:4,StringNormalize:8,RegExp:16,RegExpCompiler:32,JSON:64,Proxy:128,MapSet:256,TypedArrays:512,Promise:1024,BigInt:2048,BigFloat:4096,BigDecimal:8192,OperatorOverloading:16384,BignumExt:32768},ee={Pending:0,Fulfilled:1,Rejected:2},H={JS_GPN_STRING_MASK:1,JS_GPN_SYMBOL_MASK:2,JS_GPN_PRIVATE_MASK:4,JS_GPN_ENUM_ONLY:16,JS_GPN_SET_ENUM:32,QTS_GPN_NUMBER_MASK:64,QTS_STANDARD_COMPLIANT_NUMBER:128},Y={IsStrictlyEqual:0,IsSameValue:1,IsSameValueZero:2}});function G(...e){be&&console.log("quickjs-emscripten:",...e)}function*on(e){return yield e}function Dn(e){return on(ye(e))}function Je(e,t){return(...s)=>{let n=t.call(e,xe,...s);return ye(n)}}function Wn(e,t){let s=t.call(e,xe);return ye(s)}function ye(e){function t(s){return s.done?s.value:s.value instanceof Promise?s.value.then((n)=>t(e.next(n)),(n)=>t(e.throw(n))):t(e.next(s.value))}return t(e.next())}function fe(e,t){let s;try{e.dispose()}catch(n){s=n}if(t&&s)throw Object.assign(t,{message:`${t.message}
 Then, failed to dispose scope: ${s.message}`,disposeError:s}),t;if(t||s)throw t||s}function an(e){let t=e?Array.from(e):[];function s(){return t.forEach((a)=>a.alive?a.dispose():void 0)}function n(){return t.some((a)=>a.alive)}return Object.defineProperty(t,_e,{configurable:!0,enumerable:!1,value:s}),Object.defineProperty(t,"dispose",{configurable:!0,enumerable:!1,value:s}),Object.defineProperty(t,"alive",{configurable:!0,enumerable:!1,get:n}),t}function te(e){return!!(e&&(typeof e=="object"||typeof e=="function")&&("alive"in e)&&typeof e.alive=="boolean"&&("dispose"in e)&&typeof e.dispose=="function")}function Fn(e){if(!e)return 0;let t=0;for(let[s,n]of Object.entries(e)){if(!(s in pe))throw new tn(s);n&&(t|=pe[s])}return t}function zn(e){if(typeof e=="number")return e;if(e===void 0)return 0;let{type:t,strict:s,strip:n,compileOnly:a,backtraceBarrier:l}=e,h=0;return t==="global"&&(h|=z.JS_EVAL_TYPE_GLOBAL),t==="module"&&(h|=z.JS_EVAL_TYPE_MODULE),s&&(h|=z.JS_EVAL_FLAG_STRICT),n&&(h|=z.JS_EVAL_FLAG_STRIP),a&&(h|=z.JS_EVAL_FLAG_COMPILE_ONLY),l&&(h|=z.JS_EVAL_FLAG_BACKTRACE_BARRIER),h}function Hn(e){if(typeof e=="number")return e;if(e===void 0)return 0;let{strings:t,symbols:s,quickjsPrivate:n,onlyEnumerable:a,numbers:l,numbersAsStrings:h}=e,d=0;return t&&(d|=H.JS_GPN_STRING_MASK),s&&(d|=H.JS_GPN_SYMBOL_MASK),n&&(d|=H.JS_GPN_PRIVATE_MASK),a&&(d|=H.JS_GPN_ENUM_ONLY),l&&(d|=H.QTS_GPN_NUMBER_MASK),h&&(d|=H.QTS_STANDARD_COMPLIANT_NUMBER),d}function Gn(...e){let t=[];for(let s of e)s!==void 0&&(t=t.concat(s));return t}function Te(e,t){t.interruptHandler&&e.setInterruptHandler(t.interruptHandler),t.maxStackSizeBytes!==void 0&&e.setMaxStackSize(t.maxStackSizeBytes),t.memoryLimitBytes!==void 0&&e.setMemoryLimit(t.memoryLimitBytes)}function Ae(e,t){t.moduleLoader&&e.setModuleLoader(t.moduleLoader),t.shouldInterrupt&&e.setInterruptHandler(t.shouldInterrupt),t.memoryLimitBytes!==void 0&&e.setMemoryLimit(t.memoryLimitBytes),t.maxStackSizeBytes!==void 0&&e.setMaxStackSize(t.maxStackSizeBytes)}var Mn,Qn=(e,t)=>{for(var s in t)Mn(e,s,{get:t[s],enumerable:!0})},be=!1,Ye,we,qe,ge,Ke,Xe,en,nn,re,tn,rn,sn,xe,M,_e,Ze,A,W,Se,I,ve,un,ln,B,cn,dn=class{constructor(e){this.module=e}toPointerArray(e){let t=new Int32Array(e.map((a)=>a.value)),s=t.length*t.BYTES_PER_ELEMENT,n=this.module._malloc(s);return new Uint8Array(this.module.HEAPU8.buffer,n,s).set(new Uint8Array(t.buffer)),new A(n,void 0,(a)=>this.module._free(a))}newTypedArray(e,t){let s=new e(Array(t).fill(0)),n=s.length*s.BYTES_PER_ELEMENT,a=this.module._malloc(n),l=new e(this.module.HEAPU8.buffer,a,t);return l.set(s),new A({typedArray:l,ptr:a},void 0,(h)=>this.module._free(h.ptr))}newMutablePointerArray(e){return this.newTypedArray(Int32Array,e)}newHeapCharPointer(e){let t=this.module.lengthBytesUTF8(e),s=t+1,n=this.module._malloc(s);return this.module.stringToUTF8(e,n,s),new A({ptr:n,strlen:t},void 0,(a)=>this.module._free(a.ptr))}newHeapBufferPointer(e){let t=e.byteLength,s=this.module._malloc(t);return this.module.HEAPU8.set(e,s),new A({pointer:s,numBytes:t},void 0,(n)=>this.module._free(n.pointer))}consumeHeapCharPointer(e){let t=this.module.UTF8ToString(e);return this.module._free(e),t}},tt,$n,Bn,Un,hn,mn,Vn=class{constructor(e){this.callFunction=e.callFunction,this.shouldInterrupt=e.shouldInterrupt,this.loadModuleSource=e.loadModuleSource,this.normalizeModule=e.normalizeModule}},Ee=class{constructor(e){this.contextCallbacks=new Map,this.runtimeCallbacks=new Map,this.suspendedCount=0,this.cToHostCallbacks=new Vn({callFunction:(t,s,n,a,l,h)=>this.handleAsyncify(t,()=>{try{let d=this.contextCallbacks.get(s);if(!d)throw Error(`QuickJSContext(ctx = ${s}) not found for C function call "${h}"`);return d.callFunction(s,n,a,l,h)}catch(d){return console.error("[C to host error: returning null]",d),0}}),shouldInterrupt:(t,s)=>this.handleAsyncify(t,()=>{try{let n=this.runtimeCallbacks.get(s);if(!n)throw Error(`QuickJSRuntime(rt = ${s}) not found for C interrupt`);return n.shouldInterrupt(s)}catch(n){return console.error("[C to host interrupt: returning error]",n),1}}),loadModuleSource:(t,s,n,a)=>this.handleAsyncify(t,()=>{try{let l=this.runtimeCallbacks.get(s);if(!l)throw Error(`QuickJSRuntime(rt = ${s}) not found for C module loader`);let h=l.loadModuleSource;if(!h)throw Error(`QuickJSRuntime(rt = ${s}) does not support module loading`);return h(s,n,a)}catch(l){return console.error("[C to host module loader error: returning null]",l),0}}),normalizeModule:(t,s,n,a,l)=>this.handleAsyncify(t,()=>{try{let h=this.runtimeCallbacks.get(s);if(!h)throw Error(`QuickJSRuntime(rt = ${s}) not found for C module loader`);let d=h.normalizeModule;if(!d)throw Error(`QuickJSRuntime(rt = ${s}) does not support module loading`);return d(s,n,a,l)}catch(h){return console.error("[C to host module loader error: returning null]",h),0}})}),this.module=e,this.module.callbacks=this.cToHostCallbacks}setRuntimeCallbacks(e,t){this.runtimeCallbacks.set(e,t)}deleteRuntime(e){this.runtimeCallbacks.delete(e)}setContextCallbacks(e,t){this.contextCallbacks.set(e,t)}deleteContext(e){this.contextCallbacks.delete(e)}handleAsyncify(e,t){if(e)return e.handleSleep((n)=>{try{let a=t();if(!(a instanceof Promise)){G("asyncify.handleSleep: not suspending:",a),n(a);return}if(this.suspended)throw new Xe(`Already suspended at: ${this.suspended.stack}
Attempted to suspend at:`);this.suspended=new en(`(${this.suspendedCount++})`),G("asyncify.handleSleep: suspending:",this.suspended),a.then((l)=>{this.suspended=void 0,G("asyncify.handleSleep: resolved:",l),n(l)},(l)=>{G("asyncify.handleSleep: rejected:",l),console.error("QuickJS: cannot handle error in suspended function",l),this.suspended=void 0})}catch(a){throw G("asyncify.handleSleep: error:",a),this.suspended=void 0,a}});let s=t();if(s instanceof Promise)throw Error("Promise return value not supported in non-asyncify context.");return s}},ke=class{constructor(e,t){this.module=e,this.ffi=t,this.callbacks=new Ee(e)}newRuntime(e={}){let t=new A(this.ffi.QTS_NewRuntime(),void 0,(n)=>{this.callbacks.deleteRuntime(n),this.ffi.QTS_FreeRuntime(n)}),s=new mn({module:this.module,callbacks:this.callbacks,ffi:this.ffi,rt:t});return Te(s,e),e.moduleLoader&&s.setModuleLoader(e.moduleLoader),s}newContext(e={}){let t=this.newRuntime(),s=t.newContext({...e,ownedLifetimes:Gn(t,e.ownedLifetimes)});return t.context=s,s}evalCode(e,t={}){return I.withScope((s)=>{let n=s.manage(this.newContext());Ae(n.runtime,t);let a=n.evalCode(e,"eval.js");if(t.memoryLimitBytes!==void 0&&n.runtime.setMemoryLimit(-1),a.error)throw n.dump(s.manage(a.error));return n.dump(s.manage(a.value))})}getWasmMemory(){let e=this.module.quickjsEmscriptenInit?.(()=>{})?.getWasmMemory?.();if(!e)throw Error("Variant does not support getting WebAssembly.Memory");return e}getFFI(){return this.ffi}};var Ne=Z(()=>{ne();ne();Mn=Object.defineProperty;Ye={};Qn(Ye,{QuickJSAsyncifyError:()=>Xe,QuickJSAsyncifySuspended:()=>en,QuickJSEmptyGetOwnPropertyNames:()=>sn,QuickJSEmscriptenModuleError:()=>re,QuickJSMemoryLeakDetected:()=>nn,QuickJSNotImplemented:()=>Ke,QuickJSPromisePending:()=>rn,QuickJSUnknownIntrinsic:()=>tn,QuickJSUnwrapError:()=>we,QuickJSUseAfterFree:()=>ge,QuickJSWrongOwner:()=>qe});we=class extends Error{constructor(e,t){let s=typeof e=="object"&&e&&"message"in e?String(e.message):String(e);super(s);this.cause=e,this.context=t,this.name="QuickJSUnwrapError"}},qe=class extends Error{constructor(){super(...arguments);this.name="QuickJSWrongOwner"}},ge=class extends Error{constructor(){super(...arguments);this.name="QuickJSUseAfterFree"}},Ke=class extends Error{constructor(){super(...arguments);this.name="QuickJSNotImplemented"}},Xe=class extends Error{constructor(){super(...arguments);this.name="QuickJSAsyncifyError"}},en=class extends Error{constructor(){super(...arguments);this.name="QuickJSAsyncifySuspended"}},nn=class extends Error{constructor(){super(...arguments);this.name="QuickJSMemoryLeakDetected"}},re=class extends Error{constructor(){super(...arguments);this.name="QuickJSEmscriptenModuleError"}},tn=class extends TypeError{constructor(){super(...arguments);this.name="QuickJSUnknownIntrinsic"}},rn=class extends Error{constructor(){super(...arguments);this.name="QuickJSPromisePending"}},sn=class extends Error{constructor(){super(...arguments);this.name="QuickJSEmptyGetOwnPropertyNames"}};xe=on;xe.of=Dn;M=class{[Symbol.dispose](){return this.dispose()}},_e=Symbol.dispose??Symbol.for("Symbol.dispose"),Ze=M.prototype;Ze[_e]||(Ze[_e]=function(){return this.dispose()});A=class e extends M{constructor(t,s,n,a){super();this._value=t,this.copier=s,this.disposer=n,this._owner=a,this._alive=!0,this._constructorStack=be?Error("Lifetime constructed").stack:void 0}get alive(){return this._alive}get value(){return this.assertAlive(),this._value}get owner(){return this._owner}get dupable(){return!!this.copier}dup(){if(this.assertAlive(),!this.copier)throw Error("Non-dupable lifetime");return new e(this.copier(this._value),this.copier,this.disposer,this._owner)}consume(t){this.assertAlive();let s=t(this);return this.dispose(),s}map(t){return this.assertAlive(),t(this)}tap(t){return t(this),this}dispose(){this.assertAlive(),this.disposer&&this.disposer(this._value),this._alive=!1}assertAlive(){if(!this.alive)throw this._constructorStack?new ge(`Lifetime not alive
${this._constructorStack}
Lifetime used`):new ge("Lifetime not alive")}},W=class extends A{constructor(e,t){super(e,void 0,void 0,t)}get dupable(){return!0}dup(){return this}dispose(){}},Se=class extends A{constructor(e,t,s,n){super(e,t,s,n)}dispose(){this._alive=!1}};I=class e extends M{constructor(){super(...arguments);this._disposables=new A(new Set),this.manage=(t)=>(this._disposables.value.add(t),t)}static withScope(t){let s=new e,n;try{return t(s)}catch(a){throw n=a,a}finally{fe(s,n)}}static withScopeMaybeAsync(t,s){return Wn(void 0,function*(n){let a=new e,l;try{return yield*n.of(s.call(t,n,a))}catch(h){throw l=h,h}finally{fe(a,l)}})}static async withScopeAsync(t){let s=new e,n;try{return await t(s)}catch(a){throw n=a,a}finally{fe(s,n)}}get alive(){return this._disposables.alive}dispose(){let t=Array.from(this._disposables.value.values()).reverse();for(let s of t)s.alive&&s.dispose();this._disposables.dispose()}};ve=class e extends M{static success(t){return new un(t)}static fail(t,s){return new ln(t,s)}static is(t){return t instanceof e}},un=class extends ve{constructor(e){super();this.value=e}get alive(){return te(this.value)?this.value.alive:!0}dispose(){te(this.value)&&this.value.dispose()}unwrap(){return this.value}unwrapOr(e){return this.value}},ln=class extends ve{constructor(e,t){super();this.error=e,this.onUnwrap=t}get alive(){return te(this.error)?this.error.alive:!0}dispose(){te(this.error)&&this.error.dispose()}unwrap(){throw this.onUnwrap(this),this.error}unwrapOr(e){return e}},B=ve,cn=class extends M{constructor(e){super();this.resolve=(t)=>{this.resolveHandle.alive&&(this.context.unwrapResult(this.context.callFunction(this.resolveHandle,this.context.undefined,t||this.context.undefined)).dispose(),this.disposeResolvers(),this.onSettled())},this.reject=(t)=>{this.rejectHandle.alive&&(this.context.unwrapResult(this.context.callFunction(this.rejectHandle,this.context.undefined,t||this.context.undefined)).dispose(),this.disposeResolvers(),this.onSettled())},this.dispose=()=>{this.handle.alive&&this.handle.dispose(),this.disposeResolvers()},this.context=e.context,this.owner=e.context.runtime,this.handle=e.promiseHandle,this.settled=new Promise((t)=>{this.onSettled=t}),this.resolveHandle=e.resolveHandle,this.rejectHandle=e.rejectHandle}get alive(){return this.handle.alive||this.resolveHandle.alive||this.rejectHandle.alive}disposeResolvers(){this.resolveHandle.alive&&this.resolveHandle.dispose(),this.rejectHandle.alive&&this.rejectHandle.dispose()}},tt=Symbol("Unstable"),$n=Object.freeze({BaseObjects:!0,Date:!0,Eval:!0,StringNormalize:!0,RegExp:!0,JSON:!0,Proxy:!0,MapSet:!0,TypedArrays:!0,Promise:!0});Bn=class extends M{constructor(e,t){super();this.handle=e,this.context=t,this._isDone=!1,this.owner=t.runtime}[Symbol.iterator](){return this}next(e){if(!this.alive||this._isDone)return{done:!0,value:void 0};let t=this._next??(this._next=this.context.getProp(this.handle,"next"));return this.callIteratorMethod(t,e)}return(e){if(!this.alive)return{done:!0,value:void 0};let t=this.context.getProp(this.handle,"return");if(t===this.context.undefined&&e===void 0)return this.dispose(),{done:!0,value:void 0};let s=this.callIteratorMethod(t,e);return t.dispose(),this.dispose(),s}throw(e){if(!this.alive)return{done:!0,value:void 0};let t=e instanceof A?e:this.context.newError(e),s=this.context.getProp(this.handle,"throw"),n=this.callIteratorMethod(s,e);return t.alive&&t.dispose(),s.dispose(),this.dispose(),n}get alive(){return this.handle.alive}dispose(){this._isDone=!0,this.handle.dispose(),this._next?.dispose()}callIteratorMethod(e,t){let s=t?this.context.callFunction(e,this.handle,t):this.context.callFunction(e,this.handle);if(s.error)return this.dispose(),{value:s};let n=this.context.getProp(s.value,"done").consume((l)=>this.context.dump(l));if(n)return s.value.dispose(),this.dispose(),{done:n,value:void 0};let a=this.context.getProp(s.value,"value");return s.value.dispose(),{value:B.success(a),done:n}}},Un=class extends dn{constructor(e){super(e.module);this.scope=new I,this.copyJSValue=(t)=>this.ffi.QTS_DupValuePointer(this.ctx.value,t),this.freeJSValue=(t)=>{this.ffi.QTS_FreeValuePointer(this.ctx.value,t)},e.ownedLifetimes?.forEach((t)=>this.scope.manage(t)),this.owner=e.owner,this.module=e.module,this.ffi=e.ffi,this.rt=e.rt,this.ctx=this.scope.manage(e.ctx)}get alive(){return this.scope.alive}dispose(){return this.scope.dispose()}[Symbol.dispose](){return this.dispose()}manage(e){return this.scope.manage(e)}consumeJSCharPointer(e){let t=this.module.UTF8ToString(e);return this.ffi.QTS_FreeCString(this.ctx.value,e),t}heapValueHandle(e){return new A(e,this.copyJSValue,this.freeJSValue,this.owner)}staticHeapValueHandle(e){return this.manage(this.heapValueHandle(e)),new W(e,this.owner)}},hn=class extends M{constructor(e){super();this._undefined=void 0,this._null=void 0,this._false=void 0,this._true=void 0,this._global=void 0,this._BigInt=void 0,this._Symbol=void 0,this._SymbolIterator=void 0,this._SymbolAsyncIterator=void 0,this.fnNextId=-32768,this.fnMaps=new Map,this.cToHostCallbacks={callFunction:(t,s,n,a,l)=>{if(t!==this.ctx.value)throw Error("QuickJSContext instance received C -> JS call with mismatched ctx");let h=this.getFunction(l);if(!h)throw Error(`QuickJSContext had no callback with id ${l}`);return I.withScopeMaybeAsync(this,function*(d,f){let S=f.manage(new Se(s,this.memory.copyJSValue,this.memory.freeJSValue,this.runtime)),b=Array(n);for(let p=0;p<n;p++){let g=this.ffi.QTS_ArgvGetJSValueConstPointer(a,p);b[p]=f.manage(new Se(g,this.memory.copyJSValue,this.memory.freeJSValue,this.runtime))}try{let p=yield*d(h.apply(S,b));if(p){if("error"in p&&p.error)throw this.runtime.debugLog("throw error",p.error),p.error;let g=f.manage(p instanceof A?p:p.value);return this.ffi.QTS_DupValuePointer(this.ctx.value,g.value)}return 0}catch(p){return this.errorToHandle(p).consume((g)=>this.ffi.QTS_Throw(this.ctx.value,g.value))}})}},this.runtime=e.runtime,this.module=e.module,this.ffi=e.ffi,this.rt=e.rt,this.ctx=e.ctx,this.memory=new Un({...e,owner:this.runtime}),e.callbacks.setContextCallbacks(this.ctx.value,this.cToHostCallbacks),this.dump=this.dump.bind(this),this.getString=this.getString.bind(this),this.getNumber=this.getNumber.bind(this),this.resolvePromise=this.resolvePromise.bind(this),this.uint32Out=this.memory.manage(this.memory.newTypedArray(Uint32Array,1))}get alive(){return this.memory.alive}dispose(){this.memory.dispose()}get undefined(){if(this._undefined)return this._undefined;let e=this.ffi.QTS_GetUndefined();return this._undefined=new W(e)}get null(){if(this._null)return this._null;let e=this.ffi.QTS_GetNull();return this._null=new W(e)}get true(){if(this._true)return this._true;let e=this.ffi.QTS_GetTrue();return this._true=new W(e)}get false(){if(this._false)return this._false;let e=this.ffi.QTS_GetFalse();return this._false=new W(e)}get global(){if(this._global)return this._global;let e=this.ffi.QTS_GetGlobalObject(this.ctx.value);return this._global=this.memory.staticHeapValueHandle(e),this._global}newNumber(e){return this.memory.heapValueHandle(this.ffi.QTS_NewFloat64(this.ctx.value,e))}newString(e){let t=this.memory.newHeapCharPointer(e).consume((s)=>this.ffi.QTS_NewString(this.ctx.value,s.value.ptr));return this.memory.heapValueHandle(t)}newUniqueSymbol(e){let t=(typeof e=="symbol"?e.description:e)??"",s=this.memory.newHeapCharPointer(t).consume((n)=>this.ffi.QTS_NewSymbol(this.ctx.value,n.value.ptr,0));return this.memory.heapValueHandle(s)}newSymbolFor(e){let t=(typeof e=="symbol"?e.description:e)??"",s=this.memory.newHeapCharPointer(t).consume((n)=>this.ffi.QTS_NewSymbol(this.ctx.value,n.value.ptr,1));return this.memory.heapValueHandle(s)}getWellKnownSymbol(e){return this._Symbol??(this._Symbol=this.memory.manage(this.getProp(this.global,"Symbol"))),this.getProp(this._Symbol,e)}newBigInt(e){if(!this._BigInt){let n=this.getProp(this.global,"BigInt");this.memory.manage(n),this._BigInt=new W(n.value,this.runtime)}let t=this._BigInt,s=String(e);return this.newString(s).consume((n)=>this.unwrapResult(this.callFunction(t,this.undefined,n)))}newObject(e){e&&this.runtime.assertOwned(e);let t=e?this.ffi.QTS_NewObjectProto(this.ctx.value,e.value):this.ffi.QTS_NewObject(this.ctx.value);return this.memory.heapValueHandle(t)}newArray(){let e=this.ffi.QTS_NewArray(this.ctx.value);return this.memory.heapValueHandle(e)}newArrayBuffer(e){let t=new Uint8Array(e),s=this.memory.newHeapBufferPointer(t),n=this.ffi.QTS_NewArrayBuffer(this.ctx.value,s.value.pointer,t.length);return this.memory.heapValueHandle(n)}newPromise(e){let t=I.withScope((s)=>{let n=s.manage(this.memory.newMutablePointerArray(2)),a=this.ffi.QTS_NewPromiseCapability(this.ctx.value,n.value.ptr),l=this.memory.heapValueHandle(a),[h,d]=Array.from(n.value.typedArray).map((f)=>this.memory.heapValueHandle(f));return new cn({context:this,promiseHandle:l,resolveHandle:h,rejectHandle:d})});return e&&typeof e=="function"&&(e=new Promise(e)),e&&Promise.resolve(e).then(t.resolve,(s)=>s instanceof A?t.reject(s):this.newError(s).consume(t.reject)),t}newFunction(e,t){let s=++this.fnNextId;return this.setFunction(s,t),this.memory.heapValueHandle(this.ffi.QTS_NewFunction(this.ctx.value,s,e))}newError(e){let t=this.memory.heapValueHandle(this.ffi.QTS_NewError(this.ctx.value));return e&&typeof e=="object"?(e.name!==void 0&&this.newString(e.name).consume((s)=>this.setProp(t,"name",s)),e.message!==void 0&&this.newString(e.message).consume((s)=>this.setProp(t,"message",s))):typeof e=="string"?this.newString(e).consume((s)=>this.setProp(t,"message",s)):e!==void 0&&this.newString(String(e)).consume((s)=>this.setProp(t,"message",s)),t}typeof(e){return this.runtime.assertOwned(e),this.memory.consumeHeapCharPointer(this.ffi.QTS_Typeof(this.ctx.value,e.value))}getNumber(e){return this.runtime.assertOwned(e),this.ffi.QTS_GetFloat64(this.ctx.value,e.value)}getString(e){return this.runtime.assertOwned(e),this.memory.consumeJSCharPointer(this.ffi.QTS_GetString(this.ctx.value,e.value))}getSymbol(e){this.runtime.assertOwned(e);let t=this.memory.consumeJSCharPointer(this.ffi.QTS_GetSymbolDescriptionOrKey(this.ctx.value,e.value));return this.ffi.QTS_IsGlobalSymbol(this.ctx.value,e.value)?Symbol.for(t):Symbol(t)}getBigInt(e){this.runtime.assertOwned(e);let t=this.getString(e);return BigInt(t)}getArrayBuffer(e){this.runtime.assertOwned(e);let t=this.ffi.QTS_GetArrayBufferLength(this.ctx.value,e.value),s=this.ffi.QTS_GetArrayBuffer(this.ctx.value,e.value);if(!s)throw Error("Couldn't allocate memory to get ArrayBuffer");return new A(this.module.HEAPU8.subarray(s,s+t),void 0,()=>this.module._free(s))}getPromiseState(e){this.runtime.assertOwned(e);let t=this.ffi.QTS_PromiseState(this.ctx.value,e.value);if(t<0)return{type:"fulfilled",value:e,notAPromise:!0};if(t===ee.Pending)return{type:"pending",get error(){return new rn("Cannot unwrap a pending promise")}};let s=this.ffi.QTS_PromiseResult(this.ctx.value,e.value),n=this.memory.heapValueHandle(s);if(t===ee.Fulfilled)return{type:"fulfilled",value:n};if(t===ee.Rejected)return{type:"rejected",error:n};throw n.dispose(),Error(`Unknown JSPromiseStateEnum: ${t}`)}resolvePromise(e){this.runtime.assertOwned(e);let t=I.withScope((s)=>{let n=s.manage(this.getProp(this.global,"Promise")),a=s.manage(this.getProp(n,"resolve"));return this.callFunction(a,n,e)});return t.error?Promise.resolve(t):new Promise((s)=>{I.withScope((n)=>{let a=n.manage(this.newFunction("resolve",(f)=>{s(this.success(f&&f.dup()))})),l=n.manage(this.newFunction("reject",(f)=>{s(this.fail(f&&f.dup()))})),h=n.manage(t.value),d=n.manage(this.getProp(h,"then"));this.callFunction(d,h,a,l).unwrap().dispose()})})}isEqual(e,t,s=Y.IsStrictlyEqual){if(e===t)return!0;this.runtime.assertOwned(e),this.runtime.assertOwned(t);let n=this.ffi.QTS_IsEqual(this.ctx.value,e.value,t.value,s);if(n===-1)throw new Ke("WASM variant does not expose equality");return!!n}eq(e,t){return this.isEqual(e,t,Y.IsStrictlyEqual)}sameValue(e,t){return this.isEqual(e,t,Y.IsSameValue)}sameValueZero(e,t){return this.isEqual(e,t,Y.IsSameValueZero)}getProp(e,t){this.runtime.assertOwned(e);let s;return typeof t=="number"&&t>=0?s=this.ffi.QTS_GetPropNumber(this.ctx.value,e.value,t):s=this.borrowPropertyKey(t).consume((n)=>this.ffi.QTS_GetProp(this.ctx.value,e.value,n.value)),this.memory.heapValueHandle(s)}getLength(e){if(this.runtime.assertOwned(e),!(this.ffi.QTS_GetLength(this.ctx.value,this.uint32Out.value.ptr,e.value)<0))return this.uint32Out.value.typedArray[0]}getOwnPropertyNames(e,t={strings:!0,numbersAsStrings:!0}){this.runtime.assertOwned(e),e.value;let s=Hn(t);if(s===0)throw new sn("No options set, will return an empty array");return I.withScope((n)=>{let a=n.manage(this.memory.newMutablePointerArray(1)),l=this.ffi.QTS_GetOwnPropertyNames(this.ctx.value,a.value.ptr,this.uint32Out.value.ptr,e.value,s);if(l)return this.fail(this.memory.heapValueHandle(l));let h=this.uint32Out.value.typedArray[0],d=a.value.typedArray[0],f=new Uint32Array(this.module.HEAP8.buffer,d,h),S=Array.from(f).map((b)=>this.memory.heapValueHandle(b));return this.ffi.QTS_FreeVoidPointer(this.ctx.value,d),this.success(an(S))})}getIterator(e){let t=this._SymbolIterator??(this._SymbolIterator=this.memory.manage(this.getWellKnownSymbol("iterator")));return I.withScope((s)=>{let n=s.manage(this.getProp(e,t)),a=this.callFunction(n,e);return a.error?a:this.success(new Bn(a.value,this))})}setProp(e,t,s){this.runtime.assertOwned(e),this.borrowPropertyKey(t).consume((n)=>this.ffi.QTS_SetProp(this.ctx.value,e.value,n.value,s.value))}defineProp(e,t,s){this.runtime.assertOwned(e),I.withScope((n)=>{let a=n.manage(this.borrowPropertyKey(t)),l=s.value||this.undefined,h=!!s.configurable,d=!!s.enumerable,f=!!s.value,S=s.get?n.manage(this.newFunction(s.get.name,s.get)):this.undefined,b=s.set?n.manage(this.newFunction(s.set.name,s.set)):this.undefined;this.ffi.QTS_DefineProp(this.ctx.value,e.value,a.value,l.value,S.value,b.value,h,d,f)})}callFunction(e,t,...s){this.runtime.assertOwned(e);let n,a=s[0];a===void 0||Array.isArray(a)?n=a??[]:n=s;let l=this.memory.toPointerArray(n).consume((d)=>this.ffi.QTS_Call(this.ctx.value,e.value,t.value,n.length,d.value)),h=this.ffi.QTS_ResolveException(this.ctx.value,l);return h?(this.ffi.QTS_FreeValuePointer(this.ctx.value,l),this.fail(this.memory.heapValueHandle(h))):this.success(this.memory.heapValueHandle(l))}callMethod(e,t,s=[]){return this.getProp(e,t).consume((n)=>this.callFunction(n,e,s))}evalCode(e,t="eval.js",s){let n=s===void 0?1:0,a=zn(s),l=this.memory.newHeapCharPointer(e).consume((d)=>this.ffi.QTS_Eval(this.ctx.value,d.value.ptr,d.value.strlen,t,n,a)),h=this.ffi.QTS_ResolveException(this.ctx.value,l);return h?(this.ffi.QTS_FreeValuePointer(this.ctx.value,l),this.fail(this.memory.heapValueHandle(h))):this.success(this.memory.heapValueHandle(l))}throw(e){return this.errorToHandle(e).consume((t)=>this.ffi.QTS_Throw(this.ctx.value,t.value))}borrowPropertyKey(e){return typeof e=="number"?this.newNumber(e):typeof e=="string"?this.newString(e):new W(e.value,this.runtime)}getMemory(e){if(e===this.rt.value)return this.memory;throw Error("Private API. Cannot get memory from a different runtime")}dump(e){this.runtime.assertOwned(e);let t=this.typeof(e);if(t==="string")return this.getString(e);if(t==="number")return this.getNumber(e);if(t==="bigint")return this.getBigInt(e);if(t==="undefined")return;if(t==="symbol")return this.getSymbol(e);let s=this.getPromiseState(e);if(s.type==="fulfilled"&&!s.notAPromise)return e.dispose(),{type:s.type,value:s.value.consume(this.dump)};if(s.type==="pending")return e.dispose(),{type:s.type};if(s.type==="rejected")return e.dispose(),{type:s.type,error:s.error.consume(this.dump)};let n=this.memory.consumeJSCharPointer(this.ffi.QTS_Dump(this.ctx.value,e.value));try{return JSON.parse(n)}catch{return n}}unwrapResult(e){if(e.error){let t="context"in e.error?e.error.context:this,s=e.error.consume((n)=>this.dump(n));if(s&&typeof s=="object"&&typeof s.message=="string"){let{message:n,name:a,stack:l,...h}=s,d=new we(s,t);typeof a=="string"&&(d.name=s.name),d.message=n;let f=d.stack;throw typeof l=="string"&&(d.stack=`${a}: ${n}
${s.stack}Host: ${f}`),Object.assign(d,h),d}throw new we(s)}return e.value}[Symbol.for("nodejs.util.inspect.custom")](){return this.alive?`${this.constructor.name} { ctx: ${this.ctx.value} rt: ${this.rt.value} }`:`${this.constructor.name} { disposed }`}getFunction(e){let t=e>>8,s=this.fnMaps.get(t);if(s)return s.get(e)}setFunction(e,t){let s=e>>8,n=this.fnMaps.get(s);return n||(n=new Map,this.fnMaps.set(s,n)),n.set(e,t)}errorToHandle(e){return e instanceof A?e:this.newError(e)}encodeBinaryJSON(e){let t=this.ffi.QTS_bjson_encode(this.ctx.value,e.value);return this.memory.heapValueHandle(t)}decodeBinaryJSON(e){let t=this.ffi.QTS_bjson_decode(this.ctx.value,e.value);return this.memory.heapValueHandle(t)}success(e){return B.success(e)}fail(e){return B.fail(e,(t)=>this.unwrapResult(t))}},mn=class extends M{constructor(e){super();this.scope=new I,this.contextMap=new Map,this._debugMode=!1,this.cToHostCallbacks={shouldInterrupt:(t)=>{if(t!==this.rt.value)throw Error("QuickJSContext instance received C -> JS interrupt with mismatched rt");let s=this.interruptHandler;if(!s)throw Error("QuickJSContext had no interrupt handler");return s(this)?1:0},loadModuleSource:Je(this,function*(t,s,n,a){let l=this.moduleLoader;if(!l)throw Error("Runtime has no module loader");if(s!==this.rt.value)throw Error("Runtime pointer mismatch");let h=this.contextMap.get(n)??this.newContext({contextPointer:n});try{let d=yield*t(l(a,h));if(typeof d=="object"&&"error"in d&&d.error)throw this.debugLog("cToHostLoadModule: loader returned error",d.error),d.error;let f=typeof d=="string"?d:("value"in d)?d.value:d;return this.memory.newHeapCharPointer(f).value.ptr}catch(d){return this.debugLog("cToHostLoadModule: caught error",d),h.throw(d),0}}),normalizeModule:Je(this,function*(t,s,n,a,l){let h=this.moduleNormalizer;if(!h)throw Error("Runtime has no module normalizer");if(s!==this.rt.value)throw Error("Runtime pointer mismatch");let d=this.contextMap.get(n)??this.newContext({contextPointer:n});try{let f=yield*t(h(a,l,d));if(typeof f=="object"&&"error"in f&&f.error)throw this.debugLog("cToHostNormalizeModule: normalizer returned error",f.error),f.error;let S=typeof f=="string"?f:f.value;return d.getMemory(this.rt.value).newHeapCharPointer(S).value.ptr}catch(f){return this.debugLog("normalizeModule: caught error",f),d.throw(f),0}})},e.ownedLifetimes?.forEach((t)=>this.scope.manage(t)),this.module=e.module,this.memory=new dn(this.module),this.ffi=e.ffi,this.rt=e.rt,this.callbacks=e.callbacks,this.scope.manage(this.rt),this.callbacks.setRuntimeCallbacks(this.rt.value,this.cToHostCallbacks),this.executePendingJobs=this.executePendingJobs.bind(this),be&&this.setDebugMode(!0)}get alive(){return this.scope.alive}dispose(){return this.scope.dispose()}newContext(e={}){let t=Fn(e.intrinsics),s=new A(e.contextPointer||this.ffi.QTS_NewContext(this.rt.value,t),void 0,(a)=>{this.contextMap.delete(a),this.callbacks.deleteContext(a),this.ffi.QTS_FreeContext(a)}),n=new hn({module:this.module,ctx:s,ffi:this.ffi,rt:this.rt,ownedLifetimes:e.ownedLifetimes,runtime:this,callbacks:this.callbacks});return this.contextMap.set(s.value,n),n}setModuleLoader(e,t){this.moduleLoader=e,this.moduleNormalizer=t,this.ffi.QTS_RuntimeEnableModuleLoader(this.rt.value,this.moduleNormalizer?1:0)}removeModuleLoader(){this.moduleLoader=void 0,this.ffi.QTS_RuntimeDisableModuleLoader(this.rt.value)}hasPendingJob(){return!!this.ffi.QTS_IsJobPending(this.rt.value)}setInterruptHandler(e){let t=this.interruptHandler;this.interruptHandler=e,t||this.ffi.QTS_RuntimeEnableInterruptHandler(this.rt.value)}removeInterruptHandler(){this.interruptHandler&&(this.ffi.QTS_RuntimeDisableInterruptHandler(this.rt.value),this.interruptHandler=void 0)}executePendingJobs(e=-1){let t=this.memory.newMutablePointerArray(1),s=this.ffi.QTS_ExecutePendingJob(this.rt.value,e??-1,t.value.ptr),n=t.value.typedArray[0];if(t.dispose(),n===0)return this.ffi.QTS_FreeValuePointerRuntime(this.rt.value,s),B.success(0);let a=this.contextMap.get(n)??this.newContext({contextPointer:n}),l=a.getMemory(this.rt.value).heapValueHandle(s);if(a.typeof(l)==="number"){let h=a.getNumber(l);return l.dispose(),B.success(h)}else{let h=Object.assign(l,{context:a});return B.fail(h,(d)=>a.unwrapResult(d))}}setMemoryLimit(e){if(e<0&&e!==-1)throw Error("Cannot set memory limit to negative number. To unset, pass -1");this.ffi.QTS_RuntimeSetMemoryLimit(this.rt.value,e)}computeMemoryUsage(){let e=this.getSystemContext().getMemory(this.rt.value);return e.heapValueHandle(this.ffi.QTS_RuntimeComputeMemoryUsage(this.rt.value,e.ctx.value))}dumpMemoryUsage(){return this.memory.consumeHeapCharPointer(this.ffi.QTS_RuntimeDumpMemoryUsage(this.rt.value))}setMaxStackSize(e){if(e<0)throw Error("Cannot set memory limit to negative number. To unset, pass 0.");this.ffi.QTS_RuntimeSetMaxStackSize(this.rt.value,e)}assertOwned(e){if(e.owner&&e.owner.rt!==this.rt)throw new qe(`Handle is not owned by this runtime: ${e.owner.rt.value} != ${this.rt.value}`)}setDebugMode(e){this._debugMode=e,this.ffi.DEBUG&&this.rt.alive&&this.ffi.QTS_SetDebugLogEnabled(this.rt.value,e?1:0)}isDebugMode(){return this._debugMode}debugLog(...e){this._debugMode&&console.log("quickjs-emscripten:",...e)}[Symbol.for("nodejs.util.inspect.custom")](){return this.alive?`${this.constructor.name} { rt: ${this.rt.value} }`:`${this.constructor.name} { disposed }`}getSystemContext(){return this.context||(this.context=this.scope.manage(this.newContext())),this.context}}});var pn={};Cn(pn,{QuickJSModuleCallbacks:()=>Ee,QuickJSWASMModule:()=>ke,applyBaseRuntimeOptions:()=>Te,applyModuleEvalRuntimeOptions:()=>Ae});var fn=Z(()=>{Ne()});var Jn=class{constructor(e){this.module=e,this.DEBUG=!1,this.QTS_Throw=this.module.cwrap("QTS_Throw","number",["number","number"]),this.QTS_NewError=this.module.cwrap("QTS_NewError","number",["number"]),this.QTS_RuntimeSetMemoryLimit=this.module.cwrap("QTS_RuntimeSetMemoryLimit",null,["number","number"]),this.QTS_RuntimeComputeMemoryUsage=this.module.cwrap("QTS_RuntimeComputeMemoryUsage","number",["number","number"]),this.QTS_RuntimeDumpMemoryUsage=this.module.cwrap("QTS_RuntimeDumpMemoryUsage","number",["number"]),this.QTS_RecoverableLeakCheck=this.module.cwrap("QTS_RecoverableLeakCheck","number",[]),this.QTS_BuildIsSanitizeLeak=this.module.cwrap("QTS_BuildIsSanitizeLeak","number",[]),this.QTS_RuntimeSetMaxStackSize=this.module.cwrap("QTS_RuntimeSetMaxStackSize",null,["number","number"]),this.QTS_GetUndefined=this.module.cwrap("QTS_GetUndefined","number",[]),this.QTS_GetNull=this.module.cwrap("QTS_GetNull","number",[]),this.QTS_GetFalse=this.module.cwrap("QTS_GetFalse","number",[]),this.QTS_GetTrue=this.module.cwrap("QTS_GetTrue","number",[]),this.QTS_NewRuntime=this.module.cwrap("QTS_NewRuntime","number",[]),this.QTS_FreeRuntime=this.module.cwrap("QTS_FreeRuntime",null,["number"]),this.QTS_NewContext=this.module.cwrap("QTS_NewContext","number",["number","number"]),this.QTS_FreeContext=this.module.cwrap("QTS_FreeContext",null,["number"]),this.QTS_FreeValuePointer=this.module.cwrap("QTS_FreeValuePointer",null,["number","number"]),this.QTS_FreeValuePointerRuntime=this.module.cwrap("QTS_FreeValuePointerRuntime",null,["number","number"]),this.QTS_FreeVoidPointer=this.module.cwrap("QTS_FreeVoidPointer",null,["number","number"]),this.QTS_FreeCString=this.module.cwrap("QTS_FreeCString",null,["number","number"]),this.QTS_DupValuePointer=this.module.cwrap("QTS_DupValuePointer","number",["number","number"]),this.QTS_NewObject=this.module.cwrap("QTS_NewObject","number",["number"]),this.QTS_NewObjectProto=this.module.cwrap("QTS_NewObjectProto","number",["number","number"]),this.QTS_NewArray=this.module.cwrap("QTS_NewArray","number",["number"]),this.QTS_NewArrayBuffer=this.module.cwrap("QTS_NewArrayBuffer","number",["number","number","number"]),this.QTS_NewFloat64=this.module.cwrap("QTS_NewFloat64","number",["number","number"]),this.QTS_GetFloat64=this.module.cwrap("QTS_GetFloat64","number",["number","number"]),this.QTS_NewString=this.module.cwrap("QTS_NewString","number",["number","number"]),this.QTS_GetString=this.module.cwrap("QTS_GetString","number",["number","number"]),this.QTS_GetArrayBuffer=this.module.cwrap("QTS_GetArrayBuffer","number",["number","number"]),this.QTS_GetArrayBufferLength=this.module.cwrap("QTS_GetArrayBufferLength","number",["number","number"]),this.QTS_NewSymbol=this.module.cwrap("QTS_NewSymbol","number",["number","number","number"]),this.QTS_GetSymbolDescriptionOrKey=this.module.cwrap("QTS_GetSymbolDescriptionOrKey","number",["number","number"]),this.QTS_IsGlobalSymbol=this.module.cwrap("QTS_IsGlobalSymbol","number",["number","number"]),this.QTS_IsJobPending=this.module.cwrap("QTS_IsJobPending","number",["number"]),this.QTS_ExecutePendingJob=this.module.cwrap("QTS_ExecutePendingJob","number",["number","number","number"]),this.QTS_GetProp=this.module.cwrap("QTS_GetProp","number",["number","number","number"]),this.QTS_GetPropNumber=this.module.cwrap("QTS_GetPropNumber","number",["number","number","number"]),this.QTS_SetProp=this.module.cwrap("QTS_SetProp",null,["number","number","number","number"]),this.QTS_DefineProp=this.module.cwrap("QTS_DefineProp",null,["number","number","number","number","number","number","boolean","boolean","boolean"]),this.QTS_GetOwnPropertyNames=this.module.cwrap("QTS_GetOwnPropertyNames","number",["number","number","number","number","number"]),this.QTS_Call=this.module.cwrap("QTS_Call","number",["number","number","number","number","number"]),this.QTS_ResolveException=this.module.cwrap("QTS_ResolveException","number",["number","number"]),this.QTS_Dump=this.module.cwrap("QTS_Dump","number",["number","number"]),this.QTS_Eval=this.module.cwrap("QTS_Eval","number",["number","number","number","string","number","number"]),this.QTS_GetModuleNamespace=this.module.cwrap("QTS_GetModuleNamespace","number",["number","number"]),this.QTS_Typeof=this.module.cwrap("QTS_Typeof","number",["number","number"]),this.QTS_GetLength=this.module.cwrap("QTS_GetLength","number",["number","number","number"]),this.QTS_IsEqual=this.module.cwrap("QTS_IsEqual","number",["number","number","number","number"]),this.QTS_GetGlobalObject=this.module.cwrap("QTS_GetGlobalObject","number",["number"]),this.QTS_NewPromiseCapability=this.module.cwrap("QTS_NewPromiseCapability","number",["number","number"]),this.QTS_PromiseState=this.module.cwrap("QTS_PromiseState","number",["number","number"]),this.QTS_PromiseResult=this.module.cwrap("QTS_PromiseResult","number",["number","number"]),this.QTS_TestStringArg=this.module.cwrap("QTS_TestStringArg",null,["string"]),this.QTS_GetDebugLogEnabled=this.module.cwrap("QTS_GetDebugLogEnabled","number",["number"]),this.QTS_SetDebugLogEnabled=this.module.cwrap("QTS_SetDebugLogEnabled",null,["number","number"]),this.QTS_BuildIsDebug=this.module.cwrap("QTS_BuildIsDebug","number",[]),this.QTS_BuildIsAsyncify=this.module.cwrap("QTS_BuildIsAsyncify","number",[]),this.QTS_NewFunction=this.module.cwrap("QTS_NewFunction","number",["number","number","string"]),this.QTS_ArgvGetJSValueConstPointer=this.module.cwrap("QTS_ArgvGetJSValueConstPointer","number",["number","number"]),this.QTS_RuntimeEnableInterruptHandler=this.module.cwrap("QTS_RuntimeEnableInterruptHandler",null,["number"]),this.QTS_RuntimeDisableInterruptHandler=this.module.cwrap("QTS_RuntimeDisableInterruptHandler",null,["number"]),this.QTS_RuntimeEnableModuleLoader=this.module.cwrap("QTS_RuntimeEnableModuleLoader",null,["number","number"]),this.QTS_RuntimeDisableModuleLoader=this.module.cwrap("QTS_RuntimeDisableModuleLoader",null,["number"]),this.QTS_bjson_encode=this.module.cwrap("QTS_bjson_encode","number",["number","number"]),this.QTS_bjson_decode=this.module.cwrap("QTS_bjson_decode","number",["number","number"])}};var _n=()=>{};var Zn,Yn;var Sn=Z(()=>{Zn=(()=>{var e=import.meta.url;return function(t={}){var s,n=t,a,l,h=new Promise((r,o)=>{a=r,l=o}),d=typeof window=="object",f=typeof importScripts=="function";function S(r){r={log:r||function(){}};for(let o of S.Ia)o(r);return n.quickJSEmscriptenExtensions=r}S.Ia=[],n.quickjsEmscriptenInit=S,S.Ia.push((r)=>{r.getWasmMemory=function(){return k}});var b=Object.assign({},n),p="./this.program",g="",T,R;if(d||f)f?g=self.location.href:typeof document<"u"&&document.currentScript&&(g=document.currentScript.src),e&&(g=e),g.startsWith("blob:")?g="":g=g.substr(0,g.replace(/[?#].*/,"").lastIndexOf("/")+1),f&&(R=(r)=>{var o=new XMLHttpRequest;return o.open("GET",r,!1),o.responseType="arraybuffer",o.send(null),new Uint8Array(o.response)}),T=(r)=>fetch(r,{credentials:"same-origin"}).then((o)=>o.ok?o.arrayBuffer():Promise.reject(Error(o.status+" : "+o.url)));var x=n.print||console.log.bind(console),y=n.printErr||console.error.bind(console);Object.assign(n,b),b=null,n.thisProgram&&(p=n.thisProgram);var L=n.wasmBinary,k,U=!1,q,K,N,P,Q;function Pe(){var r=k.buffer;n.HEAP8=K=new Int8Array(r),n.HEAP16=new Int16Array(r),n.HEAPU8=N=new Uint8Array(r),n.HEAPU16=new Uint16Array(r),n.HEAP32=P=new Int32Array(r),n.HEAPU32=Q=new Uint32Array(r),n.HEAPF32=new Float32Array(r),n.HEAPF64=new Float64Array(r)}n.wasmMemory?k=n.wasmMemory:k=new WebAssembly.Memory({initial:(n.INITIAL_MEMORY||16777216)/65536,maximum:32768}),Pe();var Oe=[],Re=[],Le=[];function yn(){var r=n.preRun.shift();Oe.unshift(r)}var F=0,oe=null,j=null;function ie(r){throw n.onAbort?.(r),r="Aborted("+r+")",y(r),U=!0,q=1,r=new WebAssembly.RuntimeError(r+". Build with -sASSERTIONS for more info."),l(r),r}var Ie=(r)=>r.startsWith("data:application/octet-stream;base64,"),ae;function Ce(r){if(r==ae&&L)return new Uint8Array(L);if(R)return R(r);throw"both async and sync fetching of the wasm failed"}function vn(r){return L?Promise.resolve().then(()=>Ce(r)):T(r).then((o)=>new Uint8Array(o),()=>Ce(r))}function Me(r,o,i){return vn(r).then((u)=>WebAssembly.instantiate(u,o)).then(i,(u)=>{y(`failed to asynchronously prepare wasm: ${u}`),ie(u)})}function En(r,o){var i=ae;return L||typeof WebAssembly.instantiateStreaming!="function"||Ie(i)||typeof fetch!="function"?Me(i,r,o):fetch(i,{credentials:"same-origin"}).then((u)=>WebAssembly.instantiateStreaming(u,r).then(o,function(m){return y(`wasm streaming compile failed: ${m}`),y("falling back to ArrayBuffer instantiation"),Me(i,r,o)}))}function Qe(r){this.name="ExitStatus",this.message=`Program terminated with exit(${r})`,this.status=r}var ue=(r)=>{for(;0<r.length;)r.shift()(n)},le=n.noExitRuntime||!0,De=typeof TextDecoder<"u"?new TextDecoder:void 0,C=(r,o,i)=>{var u=o+i;for(i=o;r[i]&&!(i>=u);)++i;if(16<i-o&&r.buffer&&De)return De.decode(r.subarray(o,i));for(u="";o<i;){var m=r[o++];if(m&128){var w=r[o++]&63;if((m&224)==192)u+=String.fromCharCode((m&31)<<6|w);else{var _=r[o++]&63;m=(m&240)==224?(m&15)<<12|w<<6|_:(m&7)<<18|w<<12|_<<6|r[o++]&63,65536>m?u+=String.fromCharCode(m):(m-=65536,u+=String.fromCharCode(55296|m>>10,56320|m&1023))}}else u+=String.fromCharCode(m)}return u},Tn=[0,31,60,91,121,152,182,213,244,274,305,335],An=[0,31,59,90,120,151,181,212,243,273,304,334],J={},We=(r)=>{if(!(r instanceof Qe||r=="unwind"))throw r},ce=0,$e=(r)=>{throw q=r,le||0<ce||(n.onExit?.(r),U=!0),new Qe(r)},kn=(r)=>{if(!U)try{if(r(),!(le||0<ce))try{q=r=q,$e(r)}catch(o){We(o)}}catch(o){We(o)}},Fe;Fe=()=>performance.now();var V=(r,o,i)=>{var u=N;if(!(0<i))return 0;var m=o;i=o+i-1;for(var w=0;w<r.length;++w){var _=r.charCodeAt(w);if(55296<=_&&57343>=_){var v=r.charCodeAt(++w);_=65536+((_&1023)<<10)|v&1023}if(127>=_){if(o>=i)break;u[o++]=_}else{if(2047>=_){if(o+1>=i)break;u[o++]=192|_>>6}else{if(65535>=_){if(o+2>=i)break;u[o++]=224|_>>12}else{if(o+3>=i)break;u[o++]=240|_>>18,u[o++]=128|_>>12&63}u[o++]=128|_>>6&63}u[o++]=128|_&63}}return u[o]=0,o-m},de={},ze=()=>{if(!he){var r={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(typeof navigator=="object"&&navigator.languages&&navigator.languages[0]||"C").replace("-","_")+".UTF-8",_:p||"./this.program"},o;for(o in de)de[o]===void 0?delete r[o]:r[o]=de[o];var i=[];for(o in r)i.push(`${o}=${r[o]}`);he=i}return he},he,Nn=[null,[],[]],He=(r)=>{for(var o=0,i=0;i<r.length;++i){var u=r.charCodeAt(i);127>=u?o++:2047>=u?o+=2:55296<=u&&57343>=u?(o+=4,++i):o+=3}return o},Pn=(r,o,i,u)=>{var m={string:(E)=>{var O=0;if(E!==null&&E!==void 0&&E!==0){O=He(E)+1;var je=me(O);V(E,je,O),O=je}return O},array:(E)=>{var O=me(E.length);return K.set(E,O),O}};r=n["_"+r];var w=[],_=0;if(u)for(var v=0;v<u.length;v++){var D=m[i[v]];D?(_===0&&(_=Ue()),w[v]=D(u[v])):w[v]=u[v]}return i=r(...w),i=function(E){return _!==0&&Be(_),o==="string"?E?C(N,E):"":o==="boolean"?!!E:E}(i)},On={b:(r,o,i,u)=>{ie(`Assertion failed: ${r?C(N,r):""}, at: `+[o?o?C(N,o):"":"unknown filename",i,u?u?C(N,u):"":"unknown function"])},q:()=>{ie("")},n:()=>{le=!1,ce=0},j:function(r,o,i){r=new Date(1000*(o+2097152>>>0<4194305-!!r?(r>>>0)+4294967296*o:NaN)),P[i>>2]=r.getSeconds(),P[i+4>>2]=r.getMinutes(),P[i+8>>2]=r.getHours(),P[i+12>>2]=r.getDate(),P[i+16>>2]=r.getMonth(),P[i+20>>2]=r.getFullYear()-1900,P[i+24>>2]=r.getDay(),o=r.getFullYear(),P[i+28>>2]=(o%4!==0||o%100===0&&o%400!==0?An:Tn)[r.getMonth()]+r.getDate()-1|0,P[i+36>>2]=-(60*r.getTimezoneOffset()),o=new Date(r.getFullYear(),6,1).getTimezoneOffset();var u=new Date(r.getFullYear(),0,1).getTimezoneOffset();P[i+32>>2]=(o!=u&&r.getTimezoneOffset()==Math.min(u,o))|0},l:(r,o)=>{if(J[r]&&(clearTimeout(J[r].id),delete J[r]),!o)return 0;var i=setTimeout(()=>{delete J[r],kn(()=>Ge(r,Fe()))},o);return J[r]={id:i,Na:o},0},o:(r,o,i,u)=>{var m=new Date().getFullYear(),w=new Date(m,0,1).getTimezoneOffset();m=new Date(m,6,1).getTimezoneOffset(),Q[r>>2]=60*Math.max(w,m),P[o>>2]=Number(w!=m),o=(_)=>{var v=Math.abs(_);return`UTC${0<=_?"-":"+"}${String(Math.floor(v/60)).padStart(2,"0")}${String(v%60).padStart(2,"0")}`},r=o(w),o=o(m),m<w?(V(r,i,17),V(o,u,17)):(V(r,u,17),V(o,i,17))},p:()=>Date.now(),m:(r)=>{var o=N.length;if(r>>>=0,2147483648<r)return!1;for(var i=1;4>=i;i*=2){var u=o*(1+0.2/i);u=Math.min(u,r+100663296);e:{u=(Math.min(2147483648,65536*Math.ceil(Math.max(r,u)/65536))-k.buffer.byteLength+65535)/65536;try{k.grow(u),Pe();var m=1;break e}catch(w){}m=void 0}if(m)return!0}return!1},f:(r,o)=>{var i=0;return ze().forEach((u,m)=>{var w=o+i;m=Q[r+4*m>>2]=w;for(w=0;w<u.length;++w)K[m++]=u.charCodeAt(w);K[m]=0,i+=u.length+1}),0},g:(r,o)=>{var i=ze();Q[r>>2]=i.length;var u=0;return i.forEach((m)=>u+=m.length+1),Q[o>>2]=u,0},e:()=>52,k:function(){return 70},d:(r,o,i,u)=>{for(var m=0,w=0;w<i;w++){var _=Q[o>>2],v=Q[o+4>>2];o+=8;for(var D=0;D<v;D++){var E=N[_+D],O=Nn[r];E===0||E===10?((r===1?x:y)(C(O,0)),O.length=0):O.push(E)}m+=v}return Q[u>>2]=m,0},a:k,c:$e,s:function(r,o,i,u,m){return n.callbacks.callFunction(void 0,r,o,i,u,m)},r:function(r){return n.callbacks.shouldInterrupt(void 0,r)},i:function(r,o,i){return i=i?C(N,i):"",n.callbacks.loadModuleSource(void 0,r,o,i)},h:function(r,o,i,u){return i=i?C(N,i):"",u=u?C(N,u):"",n.callbacks.normalizeModule(void 0,r,o,i,u)}},c=function(){function r(i){return c=i.exports,Re.unshift(c.t),F--,n.monitorRunDependencies?.(F),F==0&&(oe!==null&&(clearInterval(oe),oe=null),j&&(i=j,j=null,i())),c}var o={a:On};if(F++,n.monitorRunDependencies?.(F),n.instantiateWasm)try{return n.instantiateWasm(o,r)}catch(i){y(`Module.instantiateWasm callback failed with error: ${i}`),l(i)}return ae||=n.locateFile?Ie("emscripten-module.wasm")?"emscripten-module.wasm":n.locateFile?n.locateFile("emscripten-module.wasm",g):g+"emscripten-module.wasm":new URL("emscripten-module.wasm",import.meta.url).href,En(o,function(i){r(i.instance)}).catch(l),{}}();n._malloc=(r)=>(n._malloc=c.u)(r),n._QTS_Throw=(r,o)=>(n._QTS_Throw=c.v)(r,o),n._QTS_NewError=(r)=>(n._QTS_NewError=c.w)(r),n._QTS_RuntimeSetMemoryLimit=(r,o)=>(n._QTS_RuntimeSetMemoryLimit=c.x)(r,o),n._QTS_RuntimeComputeMemoryUsage=(r,o)=>(n._QTS_RuntimeComputeMemoryUsage=c.y)(r,o),n._QTS_RuntimeDumpMemoryUsage=(r)=>(n._QTS_RuntimeDumpMemoryUsage=c.z)(r),n._QTS_RecoverableLeakCheck=()=>(n._QTS_RecoverableLeakCheck=c.A)(),n._QTS_BuildIsSanitizeLeak=()=>(n._QTS_BuildIsSanitizeLeak=c.B)(),n._QTS_RuntimeSetMaxStackSize=(r,o)=>(n._QTS_RuntimeSetMaxStackSize=c.C)(r,o),n._QTS_GetUndefined=()=>(n._QTS_GetUndefined=c.D)(),n._QTS_GetNull=()=>(n._QTS_GetNull=c.E)(),n._QTS_GetFalse=()=>(n._QTS_GetFalse=c.F)(),n._QTS_GetTrue=()=>(n._QTS_GetTrue=c.G)(),n._QTS_NewRuntime=()=>(n._QTS_NewRuntime=c.H)(),n._QTS_FreeRuntime=(r)=>(n._QTS_FreeRuntime=c.I)(r),n._free=(r)=>(n._free=c.J)(r),n._QTS_NewContext=(r,o)=>(n._QTS_NewContext=c.K)(r,o),n._QTS_FreeContext=(r)=>(n._QTS_FreeContext=c.L)(r),n._QTS_FreeValuePointer=(r,o)=>(n._QTS_FreeValuePointer=c.M)(r,o),n._QTS_FreeValuePointerRuntime=(r,o)=>(n._QTS_FreeValuePointerRuntime=c.N)(r,o),n._QTS_FreeVoidPointer=(r,o)=>(n._QTS_FreeVoidPointer=c.O)(r,o),n._QTS_FreeCString=(r,o)=>(n._QTS_FreeCString=c.P)(r,o),n._QTS_DupValuePointer=(r,o)=>(n._QTS_DupValuePointer=c.Q)(r,o),n._QTS_NewObject=(r)=>(n._QTS_NewObject=c.R)(r),n._QTS_NewObjectProto=(r,o)=>(n._QTS_NewObjectProto=c.S)(r,o),n._QTS_NewArray=(r)=>(n._QTS_NewArray=c.T)(r),n._QTS_NewArrayBuffer=(r,o,i)=>(n._QTS_NewArrayBuffer=c.U)(r,o,i),n._QTS_NewFloat64=(r,o)=>(n._QTS_NewFloat64=c.V)(r,o),n._QTS_GetFloat64=(r,o)=>(n._QTS_GetFloat64=c.W)(r,o),n._QTS_NewString=(r,o)=>(n._QTS_NewString=c.X)(r,o),n._QTS_GetString=(r,o)=>(n._QTS_GetString=c.Y)(r,o),n._QTS_GetArrayBuffer=(r,o)=>(n._QTS_GetArrayBuffer=c.Z)(r,o),n._QTS_GetArrayBufferLength=(r,o)=>(n._QTS_GetArrayBufferLength=c._)(r,o),n._QTS_NewSymbol=(r,o,i)=>(n._QTS_NewSymbol=c.$)(r,o,i),n._QTS_GetSymbolDescriptionOrKey=(r,o)=>(n._QTS_GetSymbolDescriptionOrKey=c.aa)(r,o),n._QTS_IsGlobalSymbol=(r,o)=>(n._QTS_IsGlobalSymbol=c.ba)(r,o),n._QTS_IsJobPending=(r)=>(n._QTS_IsJobPending=c.ca)(r),n._QTS_ExecutePendingJob=(r,o,i)=>(n._QTS_ExecutePendingJob=c.da)(r,o,i),n._QTS_GetProp=(r,o,i)=>(n._QTS_GetProp=c.ea)(r,o,i),n._QTS_GetPropNumber=(r,o,i)=>(n._QTS_GetPropNumber=c.fa)(r,o,i),n._QTS_SetProp=(r,o,i,u)=>(n._QTS_SetProp=c.ga)(r,o,i,u),n._QTS_DefineProp=(r,o,i,u,m,w,_,v,D)=>(n._QTS_DefineProp=c.ha)(r,o,i,u,m,w,_,v,D),n._QTS_GetOwnPropertyNames=(r,o,i,u,m)=>(n._QTS_GetOwnPropertyNames=c.ia)(r,o,i,u,m),n._QTS_Call=(r,o,i,u,m)=>(n._QTS_Call=c.ja)(r,o,i,u,m),n._QTS_ResolveException=(r,o)=>(n._QTS_ResolveException=c.ka)(r,o),n._QTS_Dump=(r,o)=>(n._QTS_Dump=c.la)(r,o),n._QTS_Eval=(r,o,i,u,m,w)=>(n._QTS_Eval=c.ma)(r,o,i,u,m,w),n._QTS_GetModuleNamespace=(r,o)=>(n._QTS_GetModuleNamespace=c.na)(r,o),n._QTS_Typeof=(r,o)=>(n._QTS_Typeof=c.oa)(r,o),n._QTS_GetLength=(r,o,i)=>(n._QTS_GetLength=c.pa)(r,o,i),n._QTS_IsEqual=(r,o,i,u)=>(n._QTS_IsEqual=c.qa)(r,o,i,u),n._QTS_GetGlobalObject=(r)=>(n._QTS_GetGlobalObject=c.ra)(r),n._QTS_NewPromiseCapability=(r,o)=>(n._QTS_NewPromiseCapability=c.sa)(r,o),n._QTS_PromiseState=(r,o)=>(n._QTS_PromiseState=c.ta)(r,o),n._QTS_PromiseResult=(r,o)=>(n._QTS_PromiseResult=c.ua)(r,o),n._QTS_TestStringArg=(r)=>(n._QTS_TestStringArg=c.va)(r),n._QTS_GetDebugLogEnabled=(r)=>(n._QTS_GetDebugLogEnabled=c.wa)(r),n._QTS_SetDebugLogEnabled=(r,o)=>(n._QTS_SetDebugLogEnabled=c.xa)(r,o),n._QTS_BuildIsDebug=()=>(n._QTS_BuildIsDebug=c.ya)(),n._QTS_BuildIsAsyncify=()=>(n._QTS_BuildIsAsyncify=c.za)(),n._QTS_NewFunction=(r,o,i)=>(n._QTS_NewFunction=c.Aa)(r,o,i),n._QTS_ArgvGetJSValueConstPointer=(r,o)=>(n._QTS_ArgvGetJSValueConstPointer=c.Ba)(r,o),n._QTS_RuntimeEnableInterruptHandler=(r)=>(n._QTS_RuntimeEnableInterruptHandler=c.Ca)(r),n._QTS_RuntimeDisableInterruptHandler=(r)=>(n._QTS_RuntimeDisableInterruptHandler=c.Da)(r),n._QTS_RuntimeEnableModuleLoader=(r,o)=>(n._QTS_RuntimeEnableModuleLoader=c.Ea)(r,o),n._QTS_RuntimeDisableModuleLoader=(r)=>(n._QTS_RuntimeDisableModuleLoader=c.Fa)(r),n._QTS_bjson_encode=(r,o)=>(n._QTS_bjson_encode=c.Ga)(r,o),n._QTS_bjson_decode=(r,o)=>(n._QTS_bjson_decode=c.Ha)(r,o);var Ge=(r,o)=>(Ge=c.Ja)(r,o),Be=(r)=>(Be=c.Ka)(r),me=(r)=>(me=c.La)(r),Ue=()=>(Ue=c.Ma)();n.cwrap=(r,o,i,u)=>{var m=!i||i.every((w)=>w==="number"||w==="boolean");return o!=="string"&&m&&!u?n["_"+r]:(...w)=>Pn(r,o,i,w)},n.UTF8ToString=(r,o)=>r?C(N,r,o):"",n.stringToUTF8=(r,o,i)=>V(r,o,i),n.lengthBytesUTF8=He;var X;j=function r(){X||Ve(),X||(j=r)};function Ve(){function r(){if(!X&&(X=!0,n.calledRun=!0,!U)){if(ue(Re),a(n),n.onRuntimeInitialized?.(),n.postRun)for(typeof n.postRun=="function"&&(n.postRun=[n.postRun]);n.postRun.length;){var o=n.postRun.shift();Le.unshift(o)}ue(Le)}}if(!(0<F)){if(n.preRun)for(typeof n.preRun=="function"&&(n.preRun=[n.preRun]);n.preRun.length;)yn();ue(Oe),0<F||(n.setStatus?(n.setStatus("Running..."),setTimeout(function(){setTimeout(function(){n.setStatus("")},1),r()},1)):r())}}if(n.preInit)for(typeof n.preInit=="function"&&(n.preInit=[n.preInit]);0<n.preInit.length;)n.preInit.pop()();return Ve(),s=h,s}})(),Yn=Zn});Ne();ne();async function wn(e){let t=se(await e),[s,n,{QuickJSWASMModule:a}]=await Promise.all([t.importModuleLoader().then(se),t.importFFI(),Promise.resolve().then(() => (fn(),pn)).then(se)]),l=await s();l.type="sync";let h=new n(l);return new a(l,h)}function se(e){return e&&"default"in e&&e.default?e.default&&"default"in e.default&&e.default.default?e.default.default:e.default:e}function gn(e,t){return{...e,async importModuleLoader(){let s=se(await e.importModuleLoader());return async function(){let n=t.emscriptenModule?{...t.emscriptenModule}:{},a=t.log??((...p)=>G("newVariant moduleLoader:",...p)),l=(p,g)=>(a(...p,g),g),h=(p)=>typeof p=="function"?p():p;(t.wasmLocation||t.wasmSourceMapLocation||t.locateFile)&&(n.locateFile=(p,g)=>{let T={fileName:p,relativeTo:g};if(p.endsWith(".wasm")&&t.wasmLocation!==void 0)return l(["locateFile .wasm: provide wasmLocation",T],t.wasmLocation);if(p.endsWith(".map")){if(t.wasmSourceMapLocation!==void 0)return l(["locateFile .map: provide wasmSourceMapLocation",T],t.wasmSourceMapLocation);if(t.wasmLocation&&!t.locateFile)return l(["locateFile .map: infer from wasmLocation",T],t.wasmLocation+".map")}return t.locateFile?l(["locateFile: use provided fn",T],t.locateFile(p,g)):l(["locateFile: unhandled, passthrough",T],p)}),t.wasmBinary&&(n.wasmBinary=await h(t.wasmBinary)),t.wasmMemory&&(n.wasmMemory=await h(t.wasmMemory));let d=t.wasmModule,f;d&&(n.instantiateWasm=async(p,g)=>{f??(f=Promise.resolve(h(d)));let T=await f;if(!T)throw new re(`options.wasmModule returned ${String(T)}`);let R=await WebAssembly.instantiate(T,p);return g(R),R.exports}),n.monitorRunDependencies=(p)=>{a("monitorRunDependencies:",p)},n.quickjsEmscriptenInit=()=>jn(a);let S=s(n),b=n.quickjsEmscriptenInit?.(a);if(d&&b?.receiveWasmOffsetConverter&&!b.existingWasmOffsetConverter){let p=await h(t.wasmBinary)??new ArrayBuffer(0);f??(f=Promise.resolve(h(d)));let g=await f;if(!g)throw new re(`options.wasmModule returned ${String(g)}`);b.receiveWasmOffsetConverter(p,g)}if(b?.receiveSourceMapJSON){let p=await h(t.wasmSourceMapData);typeof p=="string"?b.receiveSourceMapJSON(JSON.parse(p)):p?b.receiveSourceMapJSON(p):b.receiveSourceMapJSON({version:3,names:[],sources:[],mappings:""})}return S}}}}function jn(e){let t="mock called, emscripten module may not be initialized yet";return{mock:!0,removeRunDependency(s){e(`${t}: removeRunDependency called:`,s)},receiveSourceMapJSON(s){e(`${t}: receiveSourceMapJSON called:`,s)},WasmOffsetConverter:void 0,receiveWasmOffsetConverter(s,n){e(`${t}: receiveWasmOffsetConverter called:`,s,n)}}}var qn={type:"sync",importFFI:()=>Promise.resolve().then(() => (_n(),{})).then((e)=>Jn),importModuleLoader:()=>Promise.resolve().then(() => (Sn(),{})).then((e)=>Yn)},bn=qn;var xn=`(() => {
  // web/vendor/dizione/symbols.js
  class ValueError extends Error {
    constructor(message) {
      super(message);
      this.name = "ValueError";
    }
  }
  var PAD = "<pad>";
  var BOS = "<bos>";
  var EOS = "<eos>";
  var SP = "<sp>";
  var UNK = "<unk>";
  var SPECIALS = [PAD, BOS, EOS, SP, UNK];
  var PUNCTUATION = [",", ".", "?", "!", ";", ":", '"', "'", "(", ")", "—", "…"];
  var CONSONANTS = [
    "p",
    "b",
    "t",
    "d",
    "k",
    "ɡ",
    "f",
    "v",
    "θ",
    "ð",
    "s",
    "z",
    "ʃ",
    "ʒ",
    "h",
    "m",
    "n",
    "ŋ",
    "l",
    "ɹ",
    "j",
    "w",
    "tʃ",
    "dʒ",
    "ɾ",
    "ʔ"
  ];
  var VOWELS = [
    "ə",
    "ɐ",
    "ɚ",
    "ᵻ",
    "ɪ",
    "i",
    "iː",
    "ɛ",
    "æ",
    "ʌ",
    "ɑː",
    "ɔ",
    "ɔː",
    "ʊ",
    "uː",
    "ɜː",
    "eɪ",
    "aɪ",
    "ɔɪ",
    "oʊ",
    "aʊ",
    "iə",
    "oː",
    "ɑːɹ",
    "ɔːɹ",
    "oːɹ",
    "ɪɹ",
    "ɛɹ",
    "ʊɹ",
    "aɪɚ",
    "aɪə",
    "əl",
    "n̩"
  ];
  var PHONES = [...CONSONANTS, ...VOWELS];
  var SYMBOLS = [...SPECIALS, ...PUNCTUATION, ...PHONES];
  var SYMBOL_TO_ID = new Map(SYMBOLS.map((symbol, index) => [symbol, index]));
  var PHONE_SET = new Set(PHONES);
  var VOWEL_SET = new Set(VOWELS);
  function tokenize(pieces) {
    const symbols = [BOS], stress = [0], unknown = [];
    for (const [punctuation, value] of pieces) {
      if (punctuation) {
        if (symbols.at(-1) !== value) {
          symbols.push(value);
          stress.push(0);
        }
        continue;
      }
      for (const word of value) {
        if (PHONE_SET.has(symbols.at(-1)) || symbols.at(-1) === UNK) {
          symbols.push(SP);
          stress.push(0);
        }
        for (const [phone, level] of word) {
          if (PHONE_SET.has(phone)) {
            symbols.push(phone);
            stress.push(level);
          } else {
            unknown.push(phone);
            symbols.push(UNK);
            stress.push(0);
          }
        }
      }
    }
    symbols.push(EOS);
    stress.push(0);
    if (!symbols.some((symbol) => PHONE_SET.has(symbol) || symbol === UNK))
      throw new ValueError("the text has nothing to pronounce");
    return { symbols, ids: symbols.map((symbol) => SYMBOL_TO_ID.get(symbol)), stress, unknown };
  }

  // web/vendor/dizione/morphology.js
  var SHORT_STEM = /(?:^|[^aeiou])[aeiou](?:[bcdfgklmnprstvz]|th)$/;
  var SIBILANT = new Set(["s", "z", "ʃ", "ʒ", "tʃ", "dʒ"]);
  var VOICELESS = new Set(["p", "t", "k", "f", "θ", "ʔ"]);
  var SPLIT = { "ɑːɹ": "ɑː", "ɔːɹ": "ɔː", "oːɹ": "oː", "ɪɹ": "ɪ", "ɛɹ": "ɛ" };
  var RHOTIC = new Set(["ɚ", "ɜː", "aɪɚ", "ʊɹ"]);
  var CONSONANT_LETTERS = new Set("bcdfghjklmnpqrstvwxz");
  var P = (...phones) => phones.map((phone) => [phone, 0]);
  var some = (phones) => phones && phones.length ? phones : null;
  var ENDINGS = [
    ["fully", P("f", "əl", "i")],
    ["lessly", P("l", "ə", "s", "l", "i")],
    ["ness", P("n", "ə", "s")],
    ["less", P("l", "ə", "s")],
    ["ments", P("m", "ə", "n", "t", "s")],
    ["ment", P("m", "ə", "n", "t")],
    ["ful", P("f", "əl")],
    ["ship", [["ʃ", 0], ["ɪ", 2], ["p", 0]]],
    ["hood", [["h", 0], ["ʊ", 2], ["d", 0]]],
    ["like", [["l", 0], ["aɪ", 2], ["k", 0]]],
    ["dom", P("d", "ə", "m")],
    ["ish", P("ɪ", "ʃ")],
    ["able", P("ə", "b", "əl")],
    ["ism", P("ɪ", "z", "ə", "m")],
    ["ist", P("ɪ", "s", "t")],
    ["wards", P("w", "ɚ", "d", "z")],
    ["ward", P("w", "ɚ", "d")],
    ["age", P("ɪ", "dʒ")],
    ["ers", P("ɚ", "z")],
    ["er", P("ɚ")],
    ["est", P("ɪ", "s", "t")],
    ["y", P("i")]
  ];
  var twice = (form) => [form, form];
  var PREFIXES = [
    ["under", twice([["ʌ", 2], ["n", 0], ["d", 0], ["ɚ", 0]])],
    ["over", twice([["oʊ", 2], ["v", 0], ["ɚ", 0]])],
    ["anti", twice([["æ", 2], ["n", 0], ["t", 0], ["i", 0]])],
    ["semi", twice([["s", 0], ["ɛ", 2], ["m", 0], ["i", 0]])],
    ["non", twice([["n", 0], ["ɑː", 2], ["n", 0]])],
    ["out", twice([["aʊ", 2], ["t", 0]])],
    ["dis", [P("d", "ɪ", "s"), [["d", 0], ["ɪ", 2], ["s", 0]]]],
    ["mis", [P("m", "ɪ", "s"), [["m", 0], ["ɪ", 2], ["s", 0]]]],
    ["un", [P("ʌ", "n"), [["ʌ", 2], ["n", 0]]]],
    ["in", [P("ɪ", "n"), [["ɪ", 2], ["n", 0]]]],
    ["re", [P("ɹ", "ᵻ"), [["ɹ", 0], ["iː", 2]]]],
    ["pre", twice([["p", 0], ["ɹ", 0], ["iː", 2]])]
  ];
  var BRITISH = [
    ["isation", "ization"],
    ["ising", "izing"],
    ["ised", "ized"],
    ["ises", "izes"],
    ["ise", "ize"],
    ["yse", "yze"],
    ["our", "or"],
    ["ourable", "orable"],
    ["ours", "ors"],
    ["oured", "ored"],
    ["ouring", "oring"],
    ["tre", "ter"],
    ["tres", "ters"],
    ["bre", "ber"],
    ["ence", "ense"],
    ["ogue", "og"],
    ["mme", "m"],
    ["lled", "led"],
    ["lling", "ling"],
    ["ller", "ler"],
    ["oul", "ol"],
    ["ae", "e"],
    ["enqui", "inqui"]
  ];
  function join(stemPhones, ending) {
    const stem = [...stemPhones];
    if (!stem.length || !ending.length)
      return [...stem, ...ending];
    const [last, stress] = stem.at(-1), [first, firstStress] = ending[0];
    if (VOWEL_SET.has(first)) {
      if (SPLIT[last]) {
        stem.splice(-1, 1, [SPLIT[last], stress], ["ɹ", 0]);
      } else if (RHOTIC.has(last)) {
        stem.push(["ɹ", 0]);
      } else if (last === "t" && stem.length > 1 && (VOWEL_SET.has(stem.at(-2)[0]) || stem.at(-2)[0] === "ɹ") && !firstStress && !(first === "ə" && ending.length > 1 && ending[1][0] === "n")) {
        stem[stem.length - 1] = ["ɾ", 0];
      } else if (last === "i") {
        stem[stem.length - 1] = first !== "ɪ" ? ["ɪ", stress] : ["i", stress];
      }
    } else if (last === "i" && ["n", "l", "f", "m"].includes(first)) {
      stem[stem.length - 1] = ["ɪ", stress];
    } else if (last === "n" && ["k", "ɡ"].includes(first)) {
      stem[stem.length - 1] = ["ŋ", 0];
    }
    return [...stem, ...ending];
  }
  function plural(stem) {
    const last = stem.at(-1)[0];
    return join(stem, SIBILANT.has(last) ? P("ᵻ", "z") : VOICELESS.has(last) ? P("s") : P("z"));
  }
  function past(stem) {
    const last = stem.at(-1)[0];
    if (["t", "d", "ɾ"].includes(last))
      return join(stem, P("ᵻ", "d"));
    return join(stem, VOICELESS.has(last) || ["s", "ʃ", "tʃ"].includes(last) ? P("t") : P("d"));
  }
  function adverb(stem) {
    const last = stem.at(-1)[0];
    return join(stem, ["əl", "l"].includes(last) ? P("i") : P("l", "i"));
  }
  function stems(body) {
    const out = [body];
    if (body.length > 2 && body.at(-1) === body.at(-2) && CONSONANT_LETTERS.has(body.at(-1)))
      out.push(body.slice(0, -1));
    if (body && (CONSONANT_LETTERS.has(body.at(-1)) || body.at(-1) === "u")) {
      out.splice(SHORT_STEM.test(body) ? 0 : out.length, 0, body + "e");
    }
    if (body.endsWith("i") && body.length > 2)
      out.push(body.slice(0, -1) + "y");
    return out;
  }
  var secondary = (phones) => phones.map(([phone, stress]) => [phone, stress === 1 ? 2 : stress]);
  var compound = (first, second) => join(first, secondary(second));
  function derive(word, lookup, part = null, depth = 0) {
    part = part || lookup;
    const stem = (spelling) => {
      if (spelling.length < 2)
        return null;
      return some(lookup(spelling)) || (depth < 2 ? some(derive(spelling, lookup, part, depth + 1)) : null);
    };
    const first = (candidates, build) => {
      for (const spelling of candidates) {
        const found = stem(spelling);
        if (found)
          return some(build(found));
      }
      return null;
    };
    const size = word.length;
    let found;
    if (word.endsWith("'s"))
      return first([word.slice(0, -2)], plural);
    if (word.endsWith("s'"))
      return first([word.slice(0, -1)], (f) => f);
    if (word.endsWith("ies") && size > 4 && (found = first([word.slice(0, -3) + "y"], plural)))
      return found;
    if (word.endsWith("ves") && size > 4) {
      found = first([word.slice(0, -3) + "f", word.slice(0, -3) + "fe"], (f) => f.at(-1)[0] === "f" ? join([...f.slice(0, -1), ["v", 0]], P("z")) : null);
      if (found)
        return found;
    }
    if (word.endsWith("es") && size > 3 && (found = first("sxzh".includes(word.at(-3)) ? [word.slice(0, -2)] : [], plural)))
      return found;
    if (word.endsWith("s") && !["ss", "us", "is"].some((end) => word.endsWith(end)) && size > 3 && (found = first([word.slice(0, -1)], plural)))
      return found;
    if (word.endsWith("ied") && size > 4 && (found = first([word.slice(0, -3) + "y"], past)))
      return found;
    if (word.endsWith("ed") && size > 3 && (found = first(stems(word.slice(0, -2)), past)))
      return found;
    if (word.endsWith("ing") && size > 4 && (found = first(stems(word.slice(0, -3)), (f) => join(f, P("ɪ", "ŋ")))))
      return found;
    if (word.endsWith("ily") && size > 4 && (found = first([word.slice(0, -3) + "y"], adverb)))
      return found;
    if (word.endsWith("ly") && size > 3) {
      found = first(word.endsWith("bly") || word.endsWith("ply") ? [word.slice(0, -2), word.slice(0, -2) + "le", word.slice(0, -1) + "e"] : [word.slice(0, -2)], adverb);
      if (found)
        return found;
    }
    for (const [spelling, phones] of ENDINGS) {
      if (!word.endsWith(spelling) || size - spelling.length <= 2)
        continue;
      const body = word.slice(0, -spelling.length);
      if (spelling === "y" && !CONSONANT_LETTERS.has(body.at(-1)))
        continue;
      const candidates = VOWEL_SET.has(phones[0][0]) ? stems(body) : body.endsWith("i") ? [body.slice(0, -1) + "y", body] : [body];
      if (found = first(candidates, (f) => join(f, phones)))
        return found;
    }
    for (const [spelling, [plain, stressed]] of PREFIXES) {
      if (!word.startsWith(spelling) || size - spelling.length <= 2)
        continue;
      if (found = stem(word.slice(spelling.length))) {
        const vowels = found.filter(([phone]) => VOWEL_SET.has(phone)).map(([, stress]) => stress);
        return join(vowels.length && vowels[0] === 1 ? plain : stressed, found);
      }
    }
    for (const [old, fresh] of BRITISH) {
      if (word.includes(old) && (found = stem(word.replace(old, fresh))))
        return found;
    }
    if (depth === 0) {
      let best = null;
      for (let cut = 4;cut < size - 3; cut++) {
        const left = some(part(word.slice(0, cut))), right = some(part(word.slice(cut)));
        if (left && right) {
          const score = Math.min(cut, size - cut);
          if (best === null || score > best[0])
            best = [score, left, right];
        }
      }
      if (best)
        return compound(best[1], best[2]);
    }
    return null;
  }

  // web/vendor/dizione/sentence.js
  var SPLIT2 = { "ɑːɹ": "ɑː", "ɔːɹ": "ɔː", "oːɹ": "oː", "ɪɹ": "ɪ", "ɛɹ": "ɛ", "ʊɹ": "ʊ" };
  var RHOTIC2 = new Set(["ɚ", "ɜː", "aɪɚ"]);
  var NO_LINK_BEFORE = new Set(["and", "or", "if"]);
  var FLAP_BEFORE_VOWEL = new Set(["it", "at"]);

  class Unit {
    constructor(word, phones, kind = "c", final = null, attach = false, source = "") {
      Object.assign(this, { word, phones, kind, final, attach, source });
    }
    get lastWord() {
      return this.word.slice(this.word.lastIndexOf(" ") + 1);
    }
    get firstWord() {
      return this.word.split(" ", 1)[0];
    }
  }
  var unstress = (phones) => phones.map(([phone]) => [phone, 0]);
  function promote(phones) {
    const marks = phones.map(([, stress]) => stress);
    if (marks.includes(1))
      return [...phones];
    const target = marks.includes(2) ? marks.lastIndexOf(2) : phones.findIndex(([phone]) => VOWEL_SET.has(phone));
    return phones.map(([phone, stress], i) => [phone, i === target ? 1 : stress]);
  }
  function stressClause(units) {
    let primaryFollows = false;
    for (let index = units.length - 1;index >= 0; index--) {
      const unit = units[index], last = index === units.length - 1;
      const promoted = () => unit.final !== null ? unit.final : promote(unit.phones);
      let phones = unit.phones;
      if (unit.kind === "u")
        phones = unstress(unit.phones);
      else if (unit.kind === "uf")
        phones = last ? promoted() : unstress(unit.phones);
      else if (unit.kind === "ur")
        phones = primaryFollows ? unstress(unit.phones) : promoted();
      else if (unit.kind === "s")
        phones = primaryFollows ? unit.phones : promoted();
      else if (unit.kind === "si")
        phones = !primaryFollows ? promoted() : index === 0 ? unit.phones : unstress(unit.phones);
      else if (unit.kind === "pf")
        phones = last ? promoted() : unit.phones;
      unit.phones = [...phones];
      primaryFollows = primaryFollows || unit.phones.some(([, stress]) => stress === 1);
    }
    if (units.length && !units.some((unit) => unit.phones.some(([, stress]) => stress))) {
      for (const unit of [...units].reverse()) {
        if (unit.phones.some(([phone]) => VOWEL_SET.has(phone))) {
          unit.phones = promote(unit.phones);
          break;
        }
      }
    }
  }
  function joinClause(units) {
    for (let index = 0;index + 1 < units.length; index++) {
      const unit = units[index], following = units[index + 1];
      if (!unit.phones.length || !following.phones.length || !VOWEL_SET.has(following.phones[0][0]))
        continue;
      const [last, stress] = unit.phones.at(-1), head = unit.phones.slice(0, -1);
      if (unit.lastWord === "the" && last === "ə")
        unit.phones = [...head, ["ɪ", stress]];
      else if (unit.lastWord === "to" && last === "ə")
        unit.phones = [...head, ["ʊ", stress]];
      else if (NO_LINK_BEFORE.has(following.firstWord))
        continue;
      else if (SPLIT2[last])
        unit.phones = [...head, [SPLIT2[last], stress], ["ɹ", 0]];
      else if (RHOTIC2.has(last))
        unit.phones = [...unit.phones, ["ɹ", 0]];
      else if (last === "t" && FLAP_BEFORE_VOWEL.has(unit.word) && unit.phones.length > 1 && VOWEL_SET.has(unit.phones.at(-2)[0])) {
        unit.phones = [...head, ["ɾ", 0]];
      }
    }
  }
  function groups(units) {
    const out = [];
    for (const unit of units) {
      if (unit.attach && out.length)
        out[out.length - 1] = [...out.at(-1), ...unit.phones];
      else
        out.push([...unit.phones]);
    }
    return out.filter((group) => group.length);
  }

  // web/vendor/dizione/align.js
  var base = (symbol) => symbol.replace(/[012]+$/, "");

  // web/vendor/dizione/convert.js
  var ARPA_VOWELS = new Set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split(" "));
  var CONSONANTS2 = {
    B: "b",
    CH: "tʃ",
    D: "d",
    DH: "ð",
    F: "f",
    G: "ɡ",
    HH: "h",
    JH: "dʒ",
    K: "k",
    L: "l",
    M: "m",
    N: "n",
    NG: "ŋ",
    P: "p",
    R: "ɹ",
    S: "s",
    SH: "ʃ",
    T: "t",
    TH: "θ",
    V: "v",
    W: "w",
    Y: "j",
    Z: "z",
    ZH: "ʒ"
  };
  var FULL_VOWELS = {
    AA: "ɑː",
    AE: "æ",
    AH: "ʌ",
    AO: "ɔː",
    AW: "aʊ",
    AY: "aɪ",
    EH: "ɛ",
    ER: "ɜː",
    EY: "eɪ",
    IH: "ɪ",
    IY: "iː",
    OW: "oʊ",
    OY: "ɔɪ",
    UH: "ʊ",
    UW: "uː"
  };
  var ARPABET = new Set([...Object.keys(CONSONANTS2), ...[...ARPA_VOWELS].flatMap((vowel) => ["0", "1", "2"].map((digit) => vowel + digit))]);
  var SIBILANTS = new Set(["S", "Z", "SH", "ZH", "CH", "JH"]);
  var VOWEL_LETTERS = new Set("aeiouy");
  var FORCE_SPELLINGS = ["forc", "ford", "sword", "worn", "torn", "sworn", "borne", "shorn", "pork", "divorc"];
  var PREFIXES2 = ["dis", "mis", "un", "in", "re", "non", "over", "pre"];
  var WEAK_PREFIXES = ["be", "de", "re", "pre"];
  var IRE_ENDINGS = ["ing", "ings", "ingly", "able", "y", "er", "ers", "est"];
  var starts = (text, ...options) => options.some((option) => text.startsWith(option));
  var isArpabet = (symbols) => symbols.length > 0 && symbols.every((symbol) => ARPABET.has(symbol));
  var vowelLetters = (run) => [...run].filter((letter) => VOWEL_LETTERS.has(letter)).join("");
  function fromText(text) {
    const phones = [];
    for (const unit of text.trim().split(/\\s+/).filter(Boolean)) {
      const stress = unit[0] === "ˈ" ? 1 : unit[0] === "ˌ" ? 2 : 0, phone = stress ? unit.slice(1) : unit;
      if (!PHONE_SET.has(phone))
        throw new ValueError(\`'\${phone}' is not a phone of the inventory\`);
      if (stress && !VOWEL_SET.has(phone))
        throw new ValueError(\`stress mark on the consonant '\${phone}'\`);
      phones.push([phone, stress]);
    }
    return phones;
  }

  class Word {
    constructor(word, arpabet, runs) {
      this.word = word;
      this.bases = arpabet.map(base);
      this.stress = arpabet.map((symbol) => "012".includes(symbol.at(-1)) ? Number(symbol.at(-1)) : null);
      arpabet.forEach((symbol, i) => {
        if (!(this.bases[i] in CONSONANTS2) && !ARPA_VOWELS.has(this.bases[i]))
          throw new ValueError(\`'\${symbol}' is not an ARPABET symbol\`);
      });
      this.aligned = runs !== null && runs !== undefined;
      this.runs = this.aligned ? [...runs] : arpabet.map(() => "");
      this.starts = [];
      let position = 0;
      for (const run of this.runs) {
        this.starts.push(position);
        position += run.length;
      }
      this.count = this.bases.length;
    }
    base(i) {
      return i >= 0 && i < this.count ? this.bases[i] : null;
    }
    vowel(i) {
      return i >= 0 && i < this.count && ARPA_VOWELS.has(this.bases[i]);
    }
    unstressed(i) {
      return this.vowel(i) && !this.stress[i];
    }
    letters(i) {
      return vowelLetters(this.runs[i]);
    }
    before(i) {
      return this.aligned ? this.word.slice(0, this.starts[i]) : "";
    }
    after(i) {
      return this.aligned ? this.word.slice(this.starts[i] + this.runs[i].length) : "";
    }
    endsWith(i, ...symbols) {
      return this.bases.slice(i + 1).join(" ") === symbols.join(" ");
    }
    firstVowel(i) {
      return !this.bases.slice(0, i).some((name) => ARPA_VOWELS.has(name));
    }
    nextVowelStress(i) {
      for (let j = i + 1;j < this.count; j++)
        if (ARPA_VOWELS.has(this.bases[j]))
          return this.stress[j];
      return null;
    }
    weakPrefix(i) {
      return this.aligned && this.firstVowel(i) && this.letters(i) === "e" && starts(this.word, ...WEAK_PREFIXES) && ["b", "d", "r", "pr"].includes(this.before(i));
    }
  }
  function northOrForce(w, i, beforeVowel) {
    if (!w.aligned)
      return "ɔː";
    const spelled = w.letters(i);
    if (["oa", "oo", "ou"].includes(spelled))
      return "oː";
    if (spelled !== "o")
      return "ɔː";
    const run = w.runs[i], tail = run.slice(run.indexOf("o") + 1) + w.after(i), rest = tail.slice(1);
    if (!beforeVowel) {
      if (rest.startsWith("e"))
        return "oː";
      if (w.before(i).endsWith("p") && rest.startsWith("t"))
        return "oː";
      return FORCE_SPELLINGS.some((spelling) => w.word.includes(spelling)) ? "oː" : "ɔː";
    }
    if (rest.startsWith("r"))
      return "ɔː";
    if (["y", "ies", "ied", "a", "as", "ah", "er", "ers"].includes(rest) || starts(rest, "ia", "io", "iu", "ing", "age"))
      return "oː";
    return "ɔː";
  }
  function weakI(w, i) {
    const nxt = w.base(i + 1), nxt2 = w.base(i + 2);
    if (nxt === "F" && nxt2 === "AH" && w.base(i + 3) === "L")
      return "i";
    if (nxt === "T" && nxt2 === "IY" || nxt === "B" && ["AH", "L"].includes(nxt2) || nxt === "F" && nxt2 === "AY")
      return "ᵻ";
    if (nxt === "T" && w.endsWith(i, "T") && ["R", "ER"].includes(w.base(i - 1)) && w.word.endsWith("ite"))
      return "ᵻ";
    return "ɪ";
  }
  function weakE(w, i) {
    const nxt = w.base(i + 1), prev = w.base(i - 1);
    if (nxt === "T" && (w.endsWith(i, "T") || w.endsWith(i, "T", "S")))
      return prev === "L" ? "ə" : prev === "R" ? "ᵻ" : "ɪ";
    if (nxt === "S" && (w.endsWith(i, "S", "T") || w.endsWith(i, "S", "T", "L", "IY")))
      return "ɪ";
    if (nxt === "JH")
      return "ɪ";
    if (nxt === "K" && w.base(i + 2) === "T")
      return "ɛ";
    if (nxt === "D" && w.endsWith(i, "D"))
      return "ɪ";
    return "ə";
  }
  function inflection(w, i) {
    if (i + 1 >= w.count || w.aligned && !(w.runs[i] + w.runs[i + 1]).includes("e"))
      return false;
    const nxt = w.base(i + 1), prev = w.base(i - 1);
    if (nxt === "D" && ["T", "D"].includes(prev) && (w.endsWith(i, "D") || w.endsWith(i, "D", "L", "IY")))
      return true;
    return nxt === "Z" && SIBILANTS.has(prev) && w.endsWith(i, "Z");
  }
  function firstSyllable(w, i) {
    if (!w.aligned || !w.firstVowel(i) || !w.nextVowelStress(i))
      return null;
    const word = w.word;
    if (i === 0 && word.startsWith("e")) {
      if (word.startsWith("ex"))
        return "ɛ";
      if (["n", "m", "s"].includes(word.slice(1, 2)) && word.slice(2, 3) && !VOWEL_LETTERS.has(word[2]) && word[2] !== word[1])
        return "ɛ";
      return "ɪ";
    }
    if (w.weakPrefix(i)) {
      if (word.startsWith("pre") || word.startsWith("be") && ["c", "g"].includes(word.slice(2, 3)))
        return "ɪ";
      return "ᵻ";
    }
    if (w.letters(i) === "i" && word.startsWith("di") && word.length > 3 && !VOWEL_LETTERS.has(word[2]) && word[2] !== "s" && VOWEL_LETTERS.has(word[3]))
      return "ᵻ";
    return null;
  }
  function reduced(w, i) {
    const name = w.bases[i], spelled = w.letters(i), nxt = w.base(i + 1), prev = w.base(i - 1);
    if (name === "IH" && nxt === "NG")
      return "ɪ";
    if (inflection(w, i))
      return "ᵻ";
    if (name === "AH") {
      if (prev === "Y" && (w.runs[i - 1] + w.runs[i]).includes("u"))
        return "ʊ";
      if (i === 0 && w.word.startsWith("a"))
        return "ɐ";
      if (i === 0 && nxt === "N" && w.word.startsWith("un"))
        return "ʌ";
      if (spelled === "a" && PREFIXES2.includes(w.before(i)) && w.runs[i].startsWith("a"))
        return "ɐ";
    }
    const prefix = firstSyllable(w, i);
    if (prefix)
      return prefix;
    if (spelled === "e" && ["K", "G"].includes(nxt) && w.runs[i + 1].startsWith("x") && w.nextVowelStress(i))
      return "ɛ";
    if (["i", "ai", "ui", "y"].includes(spelled))
      return weakI(w, i);
    if (spelled === "e")
      return weakE(w, i);
    if (spelled === "a") {
      if (nxt === "JH" || nxt === "N" && w.base(i + 2) === "JH")
        return "ɪ";
      if (nxt === "S" && w.endsWith(i, "S") && w.word.endsWith("ace"))
        return "ɪ";
      if (name === "IH" && !(nxt === "T" && w.endsWith(i, "T")))
        return "ɪ";
      return "ə";
    }
    if (name === "AH" && nxt === "M" && w.endsWith(i, "M") && w.word.endsWith("ome"))
      return "ʌ";
    return name === "IH" && !["o", "u", "ou"].includes(spelled) ? "ɪ" : "ə";
  }
  function unstressedIy(w, i) {
    const nxt = w.base(i + 1);
    if (nxt === null || w.endsWith(i, "Z") || w.endsWith(i, "D"))
      return ["i", 0];
    if (w.vowel(i + 1))
      return [nxt === "IH" && w.base(i + 2) === "NG" ? "i" : "ɪ", 0];
    if (w.weakPrefix(i))
      return w.nextVowelStress(i) === 1 ? ["ᵻ", 0] : ["iː", 2];
    return ["ɪ", 0];
  }
  function convert(word, arpabet, runs = null) {
    const w = new Word(word, [...arpabet], runs), out = [];
    const emit = (phone, stress = 0) => out.push([phone, stress || 0]);
    for (let i = 0;i < w.count; i++) {
      const name = w.bases[i], stress = w.stress[i] || 0, nxt = w.base(i + 1);
      if (!ARPA_VOWELS.has(name)) {
        if (name === "Y" && nxt === "AH" && w.unstressed(i + 1) && ["N", "L"].includes(w.base(i - 1)) && w.base(i + 2) !== "L" && (!w.aligned || (w.runs[i] + w.runs[i + 1]).includes("i"))) {
          emit("iə");
          i++;
          continue;
        }
        emit(CONSONANTS2[name]);
        continue;
      }
      const beforeVowel = w.vowel(i + 2);
      if (name === "ER") {
        emit(stress ? "ɜː" : "ɚ", stress);
        if (nxt === "R")
          i++;
        if (w.vowel(i + 1))
          emit("ɹ");
      } else if (nxt === "R" && name === "AW") {
        emit("aʊ", stress);
        emit("ɚ");
        if (beforeVowel)
          emit("ɹ");
        i++;
      } else if (nxt === "R" && ["AA", "AO", "IH", "IY", "EH", "UH", "UW", "AY"].includes(name)) {
        let quality, single;
        if (name === "AA") {
          [quality, single] = ["ɑː", "ɑːɹ"];
        } else if (name === "AO") {
          quality = northOrForce(w, i, beforeVowel);
          single = quality + "ɹ";
        } else if (name === "IH" || name === "IY") {
          quality = stress && ["e", "eo"].includes(w.letters(i)) ? "iə" : "ɪ";
          single = "ɪɹ";
        } else if (name === "EH") {
          const doubled = (w.runs[i + 1] + w.after(i + 1)).startsWith("rr") || w.runs[i].endsWith("r") && w.runs[i + 1].startsWith("r");
          [quality, single] = [w.letters(i) === "a" && doubled ? "æ" : "ɛ", "ɛɹ"];
        } else if (name === "UH" || name === "UW") {
          quality = single = "ʊɹ";
        } else {
          [quality, single] = [!w.aligned || IRE_ENDINGS.includes(w.after(i + 1)) ? "aɪɚ" : "aɪ", "aɪɚ"];
        }
        if (beforeVowel) {
          emit(quality, stress);
          emit("ɹ");
        } else
          emit(single, stress);
        i++;
      } else if (name === "AY" && nxt === "ER" && w.unstressed(i + 1) && w.runs[i + 1] === "er" && w.runs[i] !== "i") {
        emit("aɪ", stress);
      } else if (name === "AY" && nxt === "ER" && w.unstressed(i + 1)) {
        emit("aɪɚ", stress);
        i++;
        if (w.vowel(i + 1))
          emit("ɹ");
      } else if (name === "AY" && nxt === "AH" && w.unstressed(i + 1)) {
        emit("aɪə", stress);
        i++;
      } else if (name === "IY" && nxt === "AH" && w.unstressed(i + 1) && !w.weakPrefix(i)) {
        const after = w.base(i + 2);
        if (stress !== 1 && (["L", "D", "T"].includes(after) || after === "N" && w.base(i + 3) === "S")) {
          emit("ɪ");
        } else {
          emit("iə", stress);
          i++;
        }
      } else if (!stress && name === "AH" && nxt === "N" && w.base(i - 1) === "T" && w.base(i + 2) !== "T" && out.length >= 2 && out.at(-1)[0] === "t" && VOWEL_SET.has(out.at(-2)[0]) && out.at(-2)[1]) {
        out.at(-1)[0] = "ʔ";
        emit("n̩");
        i++;
      } else if (!stress && name === "AH" && nxt === "W" && w.base(i + 2) === "AH" && w.unstressed(i + 2) && (w.runs[i] + w.runs[i + 1]).includes("u")) {
        emit("uː");
        i++;
      } else if (!stress && name === "AH" && nxt === "L" && i > 0 && !(w.vowel(i + 2) && w.stress[i + 2])) {
        if (w.letters(i) === "i" && w.vowel(i + 2)) {
          emit("ɪ");
        } else if (w.base(i - 1) === "Y" && (w.runs[i - 1] + w.runs[i]).includes("u")) {
          emit("ʊ");
        } else {
          emit("əl");
          i++;
        }
      } else if (!stress && (name === "AH" || name === "IH")) {
        emit(reduced(w, i));
      } else if (name === "IY" && (!stress || stress === 2 && nxt === null)) {
        emit(...unstressedIy(w, i));
      } else if (!stress && name === "AE" && i === 0 && starts(w.word, "ad", "acc") && ["D", "K"].includes(nxt)) {
        emit("ɐ");
      } else if (!stress && name === "ER") {
        emit("ɚ");
      } else if (["AA", "AO"].includes(name) && w.letters(i) === "a" && (w.before(i).endsWith("w") || w.before(i).endsWith("qu")) && nxt === "N") {
        emit("ɔ", stress);
      } else if (name === "AO" && w.letters(i) === "o") {
        emit("ɔ", stress);
      } else {
        emit(FULL_VOWELS[name], stress);
      }
    }
    flap(out);
    for (let k = 0;k < out.length - 1; k++)
      if (out[k][0] === "n" && ["k", "ɡ"].includes(out[k + 1][0]))
        out[k][0] = "ŋ";
    settle(out);
    return out;
  }
  function flap(out) {
    for (let k = 1;k < out.length - 1; k++) {
      if (out[k][0] !== "t")
        continue;
      const before = out[k - 1][0], [after, stress] = out[k + 1];
      if (!VOWEL_SET.has(before) && before !== "ɹ" || ["n̩", "əl"].includes(before) || !VOWEL_SET.has(after) || after === "n̩")
        continue;
      const finalO = after === "oʊ" && (k + 2 === out.length || k + 3 === out.length && out[k + 2][0] === "z");
      if (stress && !finalO)
        continue;
      if (["ə", "ɚ"].includes(after) && k + 2 < out.length && out[k + 2][0] === "n")
        continue;
      out[k][0] = "ɾ";
    }
  }
  function settleStress(phones) {
    const out = phones.map(([phone, stress]) => [phone, stress]);
    settle(out);
    return out;
  }
  function settle(out) {
    const vowels = out.flatMap(([phone], k) => VOWEL_SET.has(phone) ? [k] : []);
    const primaries = vowels.filter((k) => out[k][1] === 1);
    for (const k of primaries.slice(0, -1))
      out[k][1] = 2;
    vowels.forEach((k, position) => {
      if (out[k][1] !== 2)
        return;
      const neighbours = [position - 1, position + 1].filter((p) => p >= 0 && p < vowels.length).map((p) => vowels[p]);
      if (neighbours.some((n) => out[n][1] === 1))
        out[k][1] = 0;
    });
  }

  // web/vendor/dizione/tables.js
  var DATA = {};
  var COLUMNS = /\\t+| {2,}/;
  var STRESS_CLASSES = new Set(["u", "uf", "ur", "s", "ss", "si", "pf", "p"]);
  var words = (text) => text.trim().split(/\\s+/).filter(Boolean);
  function rows(source) {
    const text = /\\n| {2}|\\t/.test(source) ? source : DATA[source], out = [];
    text.split(\`
\`).forEach((raw, index) => {
      const line = raw.trim();
      if (line && !line.startsWith("#"))
        out.push([index + 1, line.split(COLUMNS).map((column) => column.trim())]);
    });
    return out;
  }
  function functionWords() {
    const table = new Map;
    for (const [number, columns] of rows("function_words.txt")) {
      if (![3, 4].includes(columns.length) || !STRESS_CLASSES.has(columns[1])) {
        throw new ValueError(\`function_words.txt line \${number}: expected word, class, form[, final form]\`);
      }
      table.set(columns[0], [columns[1], fromText(columns[2]), columns.length === 4 ? fromText(columns[3]) : null]);
    }
    return table;
  }
  function phrases() {
    const table = new Map;
    for (const [number, columns] of rows("phrases.txt")) {
      if (![3, 4].includes(columns.length) || !STRESS_CLASSES.has(columns[1])) {
        throw new ValueError(\`phrases.txt line \${number}: expected words, class, form[, final form]\`);
      }
      const forms = columns[2].split("|").map(fromText), key = words(columns[0]);
      if (forms.length > 1 && (columns[1] !== "p" || forms.length !== key.length)) {
        throw new ValueError(\`phrases.txt line \${number}: a form with boundaries needs class p and one part per word\`);
      }
      table.set(key.join(" "), [columns[1], forms, columns.length === 4 ? fromText(columns[3]) : null]);
    }
    return table;
  }
  function entries(source) {
    if (typeof source !== "string")
      return Object.entries(source).map(([word, pronunciation]) => [word, [word, pronunciation]]);
    return rows(source);
  }
  function pronunciation(text) {
    const symbols = words(text);
    return isArpabet(symbols) ? ["arpabet", symbols] : ["phones", fromText(text)];
  }
  function pronunciations(source) {
    const table = new Map;
    for (const [where, columns] of entries(source)) {
      if (columns.length !== 2)
        throw new ValueError(\`\${where}: expected a word and its pronunciation, separated by a tab or two spaces\`);
      if (words(columns[0]).length === 1)
        table.set(columns[0].toLowerCase(), pronunciation(columns[1]));
    }
    return table;
  }
  function names(source) {
    const table = new Map;
    for (const [where, columns] of entries(source)) {
      const key = words(columns[0].toLowerCase());
      if (columns.length !== 2 || key.length < 2)
        continue;
      const parts = columns[1].split("|").map((part) => part.trim());
      if (parts.length !== key.length) {
        throw new ValueError(\`\${where}: '\${columns[0]}' has \${key.length} words and \${parts.length} pronunciations; write one per word, separated by |\`);
      }
      table.set(key.join(" "), parts.map(pronunciation));
    }
    return table;
  }
  function mapping(name) {
    return new Map(rows(name).map(([, columns]) => [columns[0], columns.length > 1 ? columns[1] : ""]));
  }

  // web/vendor/dizione/pyre.js
  var IGNORECASE = 2;
  var MULTILINE = 8;
  var DOTALL = 16;
  var ASCII = 256;
  var raw = String.raw;
  var SPACE = raw\`\\t-\\r\\x1c-\\x20\\x85\\xa0\\u{1680}\\u{2000}-\\u{200a}\\u{2028}\\u{2029}\\u{202f}\\u{205f}\\u{3000}\`;
  var CATEGORIES = {
    d: [raw\`\\p{Nd}\`, "0-9"],
    w: [raw\`\\p{L}\\p{N}_\`, "A-Za-z0-9_"],
    s: [SPACE, raw\`\\t-\\r\\x20\`]
  };
  var OTHER_DIGITS = raw\`\\xb2\\xb3\\xb9\\u{1369}-\\u{1371}\\u{19da}\\u{2070}\\u{2074}-\\u{2079}\\u{2080}-\\u{2089}\\u{2460}-\\u{2468}\\u{2474}-\\u{247c}\` + raw\`\\u{2488}-\\u{2490}\\u{24ea}\\u{24f5}-\\u{24fd}\\u{24ff}\\u{2776}-\\u{277e}\\u{2780}-\\u{2788}\\u{278a}-\\u{2792}\` + raw\`\\u{10a40}-\\u{10a43}\\u{10e60}-\\u{10e68}\` + raw\`\\u{11052}-\\u{1105a}\\u{1f100}-\\u{1f10a}\`;
  var SAME_UPPER = "69 131|73 17F|B5 3BC|345 3B9 1FBE|390 1FD3|3B0 1FE3|3B2 3D0|3B5 3F5|3B8 3D1|3BA 3F0|3C0 3D6|3C1 3F1|3C2 3C3|3C6 3D5|" + "432 1C80|434 1C81|43E 1C82|441 1C83|442 1C84 1C85|44A 1C86|463 1C87|1C88 A64B|1E61 1E9B|FB05 FB06";
  var FIXES = new Map;
  for (const group of SAME_UPPER.split("|")) {
    const codes = group.split(" ").map((code) => parseInt(code, 16));
    for (const code of codes)
      FIXES.set(code, codes.filter((other) => other !== code));
  }
  var ESCAPES = { n: 10, t: 9, r: 13, f: 12, v: 11, a: 7 };
  var MAX_DIGITS = 4300;
  var ALPHA = /^\\p{L}+$/u;
  var DECIMAL = /^\\p{Nd}+$/u;
  var DIGIT = new RegExp(\`^[\\\\p{Nd}\${OTHER_DIGITS}]+$\`, "u");
  var ALNUM = /^[\\p{L}\\p{N}]+$/u;
  var SPACES = new RegExp(\`^[\${SPACE}]+$\`, "u");
  var NOT_SPACE = new RegExp(\`[^\${SPACE}]+\`, "gu");
  var LEFT_SPACE = new RegExp(\`^[\${SPACE}]+\`, "u");
  var RIGHT_SPACE = new RegExp(\`[\${SPACE}]+$\`, "u");
  var UPPER = /\\p{Uppercase}/u;
  var LOWER = /\\p{Lowercase}/u;
  var NOT_UPPER = /[\\p{Lowercase}\\p{Lt}]/u;
  var NOT_LOWER = /[\\p{Uppercase}\\p{Lt}]/u;
  var NOT_ASCII = /[^\\x00-\\x7f]/;
  var INTEGER = /^([-+]?)(\\p{Nd}+(?:_\\p{Nd}+)*)$/u;
  function error(name, message = "") {
    const raised = new Error(message);
    raised.name = name;
    return raised;
  }
  var isalpha = (text) => ALPHA.test(text);
  var isdigit = (text) => DIGIT.test(text);
  var isalnum = (text) => ALNUM.test(text);
  var isspace = (text) => SPACES.test(text);
  var isascii = (text) => !NOT_ASCII.test(text);
  var isupper = (text) => UPPER.test(text) && !NOT_UPPER.test(text);
  var islower = (text) => LOWER.test(text) && !NOT_LOWER.test(text);
  var len = (text) => {
    let count = 0;
    for (const _ of text)
      count += 1;
    return count;
  };
  var chars = (text) => Array.from(text);
  var ord = (char) => char.codePointAt(0);
  function chr(code) {
    if (!(code >= 0 && code <= 1114111))
      throw error("ValueError", "chr() arg not in range(0x110000)");
    return String.fromCodePoint(code);
  }
  function charAt(text, offset) {
    return offset >= 0 && offset < text.length ? String.fromCodePoint(text.codePointAt(offset)) : "";
  }
  function charBefore(text, offset) {
    if (offset <= 0 || offset > text.length)
      return "";
    const low = text.charCodeAt(offset - 1);
    if (low >= 56320 && low <= 57343 && offset > 1) {
      const high = text.charCodeAt(offset - 2);
      if (high >= 55296 && high <= 56319)
        return text.slice(offset - 2, offset);
    }
    return text[offset - 1];
  }
  function tail(text, count) {
    let start = text.length;
    for (let left = count;left > 0 && start > 0; left--)
      start -= charBefore(text, start).length;
    return text.slice(start);
  }
  function item(list, index) {
    const place = index < 0 ? index + list.length : index;
    if (!(place >= 0 && place < list.length))
      throw error("IndexError", "list index out of range");
    return list[place];
  }
  function compare(a, b) {
    const left = Array.from(a);
    const right = Array.from(b);
    for (let index = 0;index < left.length && index < right.length; index++) {
      const difference = left[index].codePointAt(0) - right[index].codePointAt(0);
      if (difference)
        return difference;
    }
    return left.length - right.length;
  }
  function divmod(a, b) {
    const quotient = Math.floor(a / b);
    return [quotient, a - quotient * b];
  }
  function fields(text) {
    return text.match(NOT_SPACE) || [];
  }
  function strippers(characters) {
    const set = new Set(characters);
    return [(text) => {
      let start = 0;
      while (start < text.length && set.has(charAt(text, start)))
        start += charAt(text, start).length;
      return text.slice(start);
    }, (text) => {
      let end = text.length;
      while (end > 0 && set.has(charBefore(text, end)))
        end -= charBefore(text, end).length;
      return text.slice(0, end);
    }];
  }
  function lstrip(text, characters = null) {
    return characters === null ? text.replace(LEFT_SPACE, "") : strippers(characters)[0](text);
  }
  function rstrip(text, characters = null) {
    return characters === null ? text.replace(RIGHT_SPACE, "") : strippers(characters)[1](text);
  }
  function strip(text, characters = null) {
    return lstrip(rstrip(text, characters), characters);
  }
  function partition(text, separator) {
    const at = text.indexOf(separator);
    return at < 0 ? [text, "", ""] : [text.slice(0, at), separator, text.slice(at + separator.length)];
  }
  function rpartition(text, separator) {
    const at = text.lastIndexOf(separator);
    return at < 0 ? ["", "", text] : [text.slice(0, at), separator, text.slice(at + separator.length)];
  }
  function ljust(text, width, fill = " ") {
    return text + fill.repeat(Math.max(0, width - len(text)));
  }
  function combining(char) {
    const last = String.fromCodePoint(837);
    if ("ཱཱཱིྀུ".includes(char))
      return false;
    return char === last || (last + char).normalize("NFD") !== last + char.normalize("NFD");
  }
  function digitValue(char) {
    const code = char.codePointAt(0);
    if (code < 128)
      return code - 48;
    let zero = code;
    while (DECIMAL.test(String.fromCodePoint(zero - 1)))
      zero -= 1;
    return (code - zero) % 10;
  }
  function int(text) {
    const found = INTEGER.exec(strip(String(text)));
    if (!found)
      throw error("ValueError", \`invalid literal for int() with base 10: '\${text}'\`);
    const figures = Array.from(found[2].replaceAll("_", ""), digitValue).join("");
    if (figures.length > MAX_DIGITS)
      throw error("ValueError", "Exceeds the limit (4300 digits) for integer string conversion");
    const number = Number(figures);
    if (Number.isSafeInteger(number))
      return found[1] === "-" ? -number : number;
    return found[1] === "-" ? -BigInt(figures) : BigInt(figures);
  }
  function lowerCode(code) {
    return String.fromCodePoint(code).toLowerCase().codePointAt(0);
  }
  function upperCode(code) {
    return String.fromCodePoint(code).toUpperCase().codePointAt(0);
  }
  function isCased(code, ascii) {
    if (ascii)
      return code >= 65 && code <= 90 || code >= 97 && code <= 122;
    return code !== lowerCode(code) || code !== upperCode(code);
  }
  var lowered = null;
  function loweredTo(code) {
    if (lowered === null) {
      lowered = new Map;
      for (let other = 0;other < 131072; other++) {
        if (other >= 55296 && other <= 57343)
          continue;
        const low = lowerCode(other);
        if (low === other)
          continue;
        if (!lowered.has(low))
          lowered.set(low, []);
        lowered.get(low).push(other);
      }
    }
    return (lowerCode(code) === code ? [code] : []).concat(lowered.get(code) || []);
  }
  function caseless(codes, ascii) {
    const out = new Set;
    for (const code of codes) {
      if (ascii) {
        out.add(code);
        if (isCased(code, true))
          out.add(code ^ 32);
        continue;
      }
      const low = lowerCode(code);
      for (const same of [low].concat(FIXES.get(low) || []))
        for (const other of loweredTo(same))
          out.add(other);
    }
    return [...out].sort((a, b) => a - b);
  }
  function parse(pattern, flags) {
    const text = Array.from(pattern);
    const names = new Map;
    let at = 0;
    let groups = 0;
    const fail = (message) => error("ValueError", \`\${message} at position \${at} of the pattern \${pattern}\`);
    const eat = (char) => {
      if (text[at] !== char)
        return false;
      at += 1;
      return true;
    };
    const expect = (char) => {
      if (!eat(char))
        throw fail(\`missing \${char}\`);
    };
    const until = (char) => {
      const start = at;
      while (at < text.length && text[at] !== char)
        at += 1;
      if (at >= text.length)
        throw fail(\`missing \${char}\`);
      at += 1;
      return text.slice(start, at - 1).join("");
    };
    const hex = (size) => {
      const value = text.slice(at, at + size).join("");
      if (value.length !== size || !/^[0-9a-fA-F]+$/.test(value))
        throw fail("bad escape");
      at += size;
      return parseInt(value, 16);
    };
    const number = () => {
      const start = at;
      while (at < text.length && /^[0-9]$/.test(text[at]))
        at += 1;
      return text.slice(start, at).join("");
    };
    const group = (name) => {
      if (/^[0-9]+$/.test(name))
        return Number(name);
      if (!names.has(name))
        throw fail(\`unknown group name \${name}\`);
      return names.get(name);
    };
    function escape(inClass) {
      const char = text[at++];
      if (char === undefined)
        throw fail("bad escape");
      if ("dDwWsS".includes(char))
        return { type: "category", kind: char.toLowerCase(), negate: char !== char.toLowerCase() };
      if (char === "x")
        return { type: "char", code: hex(2) };
      if (char === "u")
        return { type: "char", code: hex(4) };
      if (char === "U")
        return { type: "char", code: hex(8) };
      if (char === "0")
        return { type: "char", code: 0 };
      if (char in ESCAPES)
        return { type: "char", code: ESCAPES[char] };
      if (inClass) {
        if (char === "b")
          return { type: "char", code: 8 };
      } else {
        if (char === "b" || char === "B")
          return { type: "boundary", negate: char === "B" };
        if (char === "A")
          return { type: "start" };
        if (char === "Z")
          return { type: "end", last: true };
        if (/^[1-9]$/.test(char)) {
          const second = /^[0-9]$/.test(text[at] || "") ? text[at++] : "";
          return { type: "same", group: Number(char + second) };
        }
      }
      if (/^[A-Za-z0-9]$/.test(char))
        throw fail(\`bad escape \\\\\${char}\`);
      return { type: "char", code: char.codePointAt(0) };
    }
    function set(mode) {
      const node = { type: "set", negate: eat("^"), items: [], caseless: mode.caseless, ascii: mode.ascii };
      let first = true;
      for (;; ) {
        if (at >= text.length)
          throw fail("unterminated character set");
        if (text[at] === "]" && !first)
          break;
        first = false;
        const low = text[at] === "\\\\" ? (at++, escape(true)) : { type: "char", code: text[at++].codePointAt(0) };
        if (low.type === "char" && text[at] === "-" && at + 1 < text.length && text[at + 1] !== "]") {
          at += 1;
          const high = text[at] === "\\\\" ? (at++, escape(true)) : { type: "char", code: text[at++].codePointAt(0) };
          if (high.type !== "char" || high.code < low.code)
            throw fail("bad character range");
          node.items.push({ type: "range", from: low.code, to: high.code });
        } else {
          node.items.push(low);
        }
      }
      at += 1;
      return node;
    }
    function scoped(mode) {
      const letters = { i: "caseless", a: "ascii", s: "dotall", m: "multiline", u: null };
      const changed = { ...mode };
      let value = true;
      for (;; ) {
        const char = text[at++];
        if (char === ":" || char === ")") {
          if (char === ")")
            throw fail("flags for the whole pattern are given as an argument");
          return changed;
        }
        if (char === "-")
          value = false;
        else if (char in letters) {
          if (letters[char])
            changed[letters[char]] = value;
        } else
          throw fail("unknown flag");
      }
    }
    function open(mode) {
      if (!eat("?")) {
        const index = ++groups;
        return { type: "group", kind: "capture", index, body: choice(mode) };
      }
      const char = text[at++];
      if (char === ":")
        return { type: "group", kind: "plain", body: choice(mode) };
      if (char === "=" || char === "!")
        return { type: "group", kind: char === "=" ? "ahead" : "notAhead", body: choice(mode) };
      if (char === "<") {
        const next = text[at++];
        if (next !== "=" && next !== "!")
          throw fail("unknown extension");
        return { type: "group", kind: next === "=" ? "behind" : "notBehind", body: choice(mode) };
      }
      if (char === "P") {
        if (eat("=")) {
          const node = { type: "same", group: group(until(")")) };
          at -= 1;
          return node;
        }
        expect("<");
        const name = until(">");
        const index = ++groups;
        names.set(name, index);
        return { type: "group", kind: "capture", index, body: choice(mode) };
      }
      if (char === "(") {
        const node = { type: "if", group: group(until(")")), yes: branch(mode), no: [] };
        if (eat("|"))
          node.no = branch(mode);
        return node;
      }
      if (char === "#") {
        until(")");
        at -= 1;
        return { type: "group", kind: "plain", body: { type: "choice", branches: [[]] } };
      }
      if (char === ">")
        throw fail("atomic groups are not supported");
      at -= 1;
      return { type: "group", kind: "plain", body: choice(scoped(mode)) };
    }
    function repeat(node) {
      const start = at;
      let least = 0;
      let most = Infinity;
      if (eat("*"))
        most = Infinity;
      else if (eat("+"))
        least = 1;
      else if (eat("?"))
        most = 1;
      else if (eat("{")) {
        const low = number();
        const comma = eat(",");
        const high = comma ? number() : low;
        if (!eat("}") || low === "" && high === "") {
          at = start;
          return null;
        }
        least = low === "" ? 0 : Number(low);
        most = high === "" ? Infinity : Number(high);
      } else
        return null;
      const lazy = eat("?");
      if (!lazy && text[at] === "+")
        throw fail("possessive repeats are not supported");
      return { type: "repeat", node, least, most, lazy };
    }
    function branch(mode) {
      const nodes = [];
      while (at < text.length && text[at] !== "|" && text[at] !== ")") {
        const char = text[at++];
        let node;
        if (char === "(") {
          node = open(mode);
          expect(")");
        } else if (char === "[")
          node = set(mode);
        else if (char === ".")
          node = { type: "any", dotall: mode.dotall };
        else if (char === "^")
          node = { type: "start", multiline: mode.multiline };
        else if (char === "$")
          node = { type: "end", multiline: mode.multiline };
        else if (char === "\\\\")
          node = escape(false);
        else
          node = { type: "char", code: char.codePointAt(0) };
        if (node.type === "char" || node.type === "category" || node.type === "boundary" || node.type === "same") {
          node.caseless = mode.caseless;
          node.ascii = mode.ascii;
        }
        const repeated = "*+?{".includes(text[at] || " ") ? repeat(node) : null;
        nodes.push(repeated || node);
      }
      return nodes;
    }
    function choice(mode) {
      const branches = [branch(mode)];
      while (eat("|"))
        branches.push(branch(mode));
      return { type: "choice", branches };
    }
    const tree = choice({
      caseless: Boolean(flags & IGNORECASE),
      ascii: Boolean(flags & ASCII),
      dotall: Boolean(flags & DOTALL),
      multiline: Boolean(flags & MULTILINE)
    });
    if (at < text.length)
      throw fail("unbalanced parenthesis");
    return { tree, groups, names };
  }
  function quote(code) {
    const char = String.fromCodePoint(code);
    return /^[A-Za-z0-9]$/.test(char) ? char : \`\\\\u{\${code.toString(16)}}\`;
  }
  function listed(codes) {
    let out = "";
    for (let index = 0;index < codes.length; index++) {
      let end = index;
      while (end + 1 < codes.length && codes[end + 1] === codes[end] + 1)
        end += 1;
      out += end > index + 1 ? \`\${quote(codes[index])}-\${quote(codes[end])}\` : quote(codes[index]) + (end > index ? quote(codes[end]) : "");
      index = end;
    }
    return out;
  }
  function contains(node, index) {
    if (node.type === "group")
      return node.kind === "capture" && node.index === index || node.body.branches.some((nodes) => nodes.some((inner) => contains(inner, index)));
    if (node.type === "repeat")
      return contains(node.node, index);
    return false;
  }
  function build(parsed, shift) {
    const map = Array.from({ length: parsed.groups + 1 }, () => []);
    const latest = new Map;
    let count = shift;
    map[0].push(0);
    const category = (node) => CATEGORIES[node.kind][node.ascii ? 1 : 0];
    function setSource(node) {
      let codes = [];
      let simple = "";
      const others = [];
      let cased = false;
      for (const part of node.items) {
        if (part.type === "category") {
          const inner = CATEGORIES[part.kind][node.ascii ? 1 : 0];
          if (part.negate)
            others.push(\`[^\${inner}]\`);
          else
            simple += inner;
        } else if (!node.caseless) {
          simple += part.type === "char" ? quote(part.code) : \`\${quote(part.from)}-\${quote(part.to)}\`;
        } else {
          const from = part.type === "char" ? part.code : part.from;
          const to = part.type === "char" ? part.code : part.to;
          for (let code = from;code <= to; code++) {
            codes.push(code);
            cased = cased || isCased(code, node.ascii);
          }
        }
      }
      if (codes.length)
        simple += listed(cased ? caseless(codes, node.ascii) : codes.sort((a, b) => a - b));
      if (!others.length)
        return \`[\${node.negate ? "^" : ""}\${simple}]\`;
      const any = (simple ? [\`[\${simple}]\`] : []).concat(others).join("|");
      return node.negate ? \`(?:(?!\${any})[^])\` : \`(?:\${any})\`;
    }
    function one(node) {
      if (node.type === "char") {
        if (!node.caseless || !isCased(node.code, node.ascii))
          return quote(node.code);
        const codes = caseless([node.code], node.ascii);
        return codes.length === 1 ? quote(codes[0]) : \`[\${listed(codes)}]\`;
      }
      if (node.type === "category")
        return \`[\${node.negate ? "^" : ""}\${category(node)}]\`;
      if (node.type === "set")
        return setSource(node);
      if (node.type === "any")
        return node.dotall ? "[^]" : "[^\\\\n]";
      if (node.type === "start")
        return node.multiline ? "(?<![^\\\\n])" : "^";
      if (node.type === "end")
        return node.last ? "$" : node.multiline ? "(?=\\\\n|$)" : "(?=\\\\n?$)";
      if (node.type === "boundary") {
        const word = \`[\${CATEGORIES.w[node.ascii ? 1 : 0]}]\`;
        return node.negate ? \`(?:(?<=\${word})(?=\${word})|(?<!\${word})(?!\${word}))\` : \`(?:(?<=\${word})(?!\${word})|(?<!\${word})(?=\${word}))\`;
      }
      if (node.type === "same") {
        if (node.caseless)
          throw error("ValueError", "a group repeated without regard to case is not supported");
        if (!latest.has(node.group))
          throw error("ValueError", \`group \${node.group} is repeated before it is closed\`);
        return \`(?:\\\\\${latest.get(node.group)})\`;
      }
      if (node.type === "repeat") {
        const inner = one(node.node);
        const unit = ["char", "category", "set", "any", "group"].includes(node.node.type) && !/^\\(\\?<?[=!]/.test(inner) ? inner : \`(?:\${inner})\`;
        const most = node.most === Infinity ? "" : String(node.most);
        const times = node.least === 0 && node.most === Infinity ? "*" : node.least === 1 && node.most === Infinity ? "+" : node.least === 0 && node.most === 1 ? "?" : node.least === node.most ? \`{\${node.least}}\` : \`{\${node.least},\${most}}\`;
        return unit + times + (node.lazy ? "?" : "");
      }
      if (node.type === "group") {
        if (node.kind === "capture") {
          const index = ++count;
          map[node.index].push(index);
          const inner = any(node.body);
          latest.set(node.index, index);
          return \`(\${inner})\`;
        }
        const opening = { plain: "(?:", ahead: "(?=", notAhead: "(?!", behind: "(?<=", notBehind: "(?<!" }[node.kind];
        return \`\${opening}\${any(node.body)})\`;
      }
      throw error("ValueError", "a test for a group can only follow that group in the same sequence");
    }
    function sequence(nodes) {
      const at = nodes.findIndex((node) => node.type === "if");
      if (at < 0)
        return nodes.map(one).join("");
      const test = nodes[at];
      const where = nodes.findIndex((node, index) => index < at && contains(node, test.group));
      if (where < 0)
        throw error("ValueError", "a test for a group can only follow that group in the same sequence");
      const holder = nodes[where];
      const head = nodes.slice(0, where);
      const middle = nodes.slice(where + 1, at);
      const rest = nodes.slice(at + 1);
      const optional = holder.type === "repeat" && holder.least === 0 && holder.most === 1;
      if (!optional && !(holder.type === "group" && holder.kind === "capture" && holder.index === test.group)) {
        throw error("ValueError", "a test for a group needs that group to be optional or always present");
      }
      if (!optional)
        return sequence([...head, holder, ...middle, ...test.yes, ...rest]);
      const present = [holder.node, ...middle, ...test.yes, ...rest];
      const absent = [...middle, ...test.no, ...rest];
      const order = holder.lazy ? [absent, present] : [present, absent];
      return \`\${sequence(head)}(?:\${order.map(sequence).join("|")})\`;
    }
    function any(node) {
      return node.branches.map(sequence).join("|");
    }
    const source = any(parsed.tree);
    return { source: shift ? \`(?=([^]*))(?:\${source})(?!\\\\1)\` : source, map };
  }
  class Match {
    constructor(pattern, regex, found, text) {
      this.re = pattern;
      this.regex = regex;
      this.found = found;
      this.string = text;
      this.from = found.index;
      this.to = found.index + found[0].length;
      this.spans = null;
    }
    place(id) {
      const index = typeof id === "string" ? this.re.names.get(id) : id;
      if (index === undefined || !(index >= 0 && index <= this.re.groups))
        throw error("IndexError", "no such group");
      for (const place of this.regex.map[index])
        if (this.found[place] !== undefined)
          return place;
      return -1;
    }
    value(id) {
      const place = this.place(id);
      return place < 0 ? null : this.found[place];
    }
    group(...ids) {
      if (ids.length === 0)
        return this.found[0];
      return ids.length === 1 ? this.value(ids[0]) : ids.map((id) => this.value(id));
    }
    groups(missing = null) {
      const out = [];
      for (let index = 1;index <= this.re.groups; index++)
        out.push(this.value(index) ?? missing);
      return out;
    }
    groupdict(missing = null) {
      const out = {};
      for (const [name, index] of this.re.names)
        out[name] = this.value(index) ?? missing;
      return out;
    }
    span(id = 0) {
      if (id === 0)
        return [this.from, this.to];
      const place = this.place(id);
      if (place < 0)
        return [-1, -1];
      if (this.spans === null) {
        const twin = this.re.twin(this.regex);
        twin.lastIndex = this.from;
        this.spans = twin.exec(this.string).indices;
      }
      return this.spans[place];
    }
    start(id = 0) {
      return this.span(id)[0];
    }
    end(id = 0) {
      return this.span(id)[1];
    }
  }

  class Pattern {
    constructor(pattern, flags = 0) {
      this.pattern = pattern;
      this.flags = flags;
      this.parsed = parse(pattern, flags);
      this.groups = this.parsed.groups;
      this.names = this.parsed.names;
      const { source, map } = build(this.parsed, 0);
      this.source = source;
      this.map = map;
      this.made = new Map;
      this.twins = new Map;
    }
    regex(kind) {
      if (!this.made.has(kind)) {
        let regex;
        if (kind === "search")
          regex = new RegExp(this.source, "gu");
        else if (kind === "match")
          regex = new RegExp(this.source, "yu");
        else if (kind === "full")
          regex = new RegExp(\`(?:\${this.source})$\`, "yu");
        else {
          const { source, map } = build(this.parsed, 1);
          regex = new RegExp(source, "yu");
          regex.map = map;
        }
        regex.map = regex.map || this.map;
        this.made.set(kind, regex);
      }
      return this.made.get(kind);
    }
    twin(regex) {
      if (!this.twins.has(regex))
        this.twins.set(regex, new RegExp(regex.source, "dyu"));
      return this.twins.get(regex);
    }
    run(kind, text, start) {
      const regex = this.regex(kind);
      regex.lastIndex = start;
      const found = regex.exec(text);
      return found === null ? null : new Match(this, regex, found, text);
    }
    search(text, start = 0) {
      return this.run("search", text, start);
    }
    match(text, start = 0) {
      return this.run("match", text, start);
    }
    fullmatch(text) {
      return this.run("full", text, 0);
    }
    finditer(text) {
      const out = [];
      let at = 0;
      while (at <= text.length) {
        const found = this.run("search", text, at);
        if (found === null)
          break;
        out.push(found);
        at = found.to;
        if (found.to > found.from)
          continue;
        const more = this.run("advance", text, at);
        if (more !== null) {
          out.push(more);
          at = more.to;
        } else {
          at += Math.max(1, charAt(text, at).length);
        }
      }
      return out;
    }
    findall(text) {
      return this.finditer(text).map((found) => this.groups === 0 ? found.group(0) : this.groups === 1 ? found.value(1) ?? "" : found.groups(""));
    }
    sub(replacement, text) {
      const found = this.finditer(text);
      if (!found.length)
        return text;
      const fill = typeof replacement === "function" ? replacement : template(replacement);
      let out = "";
      let at = 0;
      for (const match of found) {
        out += text.slice(at, match.from) + fill(match);
        at = match.to;
      }
      return out + text.slice(at);
    }
    split(text) {
      const out = [];
      let at = 0;
      for (const match of this.finditer(text)) {
        out.push(text.slice(at, match.from), ...match.groups());
        at = match.to;
      }
      out.push(text.slice(at));
      return out;
    }
  }
  function template(text) {
    const parts = [];
    const pattern = /\\\\(?:g<([^>]*)>|([1-9][0-9]?)|([\\s\\S]))|([^\\\\]+)/g;
    for (const [, name, index, escaped, plain] of text.matchAll(pattern)) {
      if (plain !== undefined)
        parts.push(plain);
      else if (name !== undefined)
        parts.push({ group: /^[0-9]+$/.test(name) ? Number(name) : name });
      else if (index !== undefined)
        parts.push({ group: Number(index) });
      else if (escaped in ESCAPES)
        parts.push(String.fromCodePoint(ESCAPES[escaped]));
      else if (escaped === "\\\\")
        parts.push("\\\\");
      else if (/^[A-Za-z0-9]$/.test(escaped))
        throw error("ValueError", \`bad escape \\\\\${escaped}\`);
      else
        parts.push("\\\\" + escaped);
    }
    return (match) => parts.map((part) => typeof part === "string" ? part : match.value(part.group) ?? "").join("");
  }
  var compiled = new Map;
  function compile(pattern, flags = 0) {
    if (pattern instanceof Pattern)
      return pattern;
    const key = flags + ":" + pattern;
    let made = compiled.get(key);
    if (made === undefined) {
      if (compiled.size >= 2000)
        compiled.clear();
      made = new Pattern(pattern, flags);
      compiled.set(key, made);
    }
    return made;
  }
  var search = (pattern, text, flags = 0) => compile(pattern, flags).search(text);
  var match = (pattern, text, flags = 0) => compile(pattern, flags).match(text);
  var fullmatch = (pattern, text, flags = 0) => compile(pattern, flags).fullmatch(text);
  var findall = (pattern, text, flags = 0) => compile(pattern, flags).findall(text);
  var sub = (pattern, replacement, text, flags = 0) => compile(pattern, flags).sub(replacement, text);
  var split = (pattern, text, flags = 0) => compile(pattern, flags).split(text);
  function escape(text) {
    return text.replace(/[()[\\]{}?*+\\-|^$\\\\.&~# \\t\\n\\r\\v\\f]/g, "\\\\$&");
  }

  // web/vendor/dizione/normalize.js
  var r = String.raw;
  var Word2 = (text, rest = {}) => ({ text, attach: false, raw: "", spell: false, phones: null, ...rest });
  var Punct = (mark) => ({ mark });
  var isPunct = (token) => token.mark !== undefined;
  var _SPELL = chr(57344);
  var _END = chr(57345);
  var _INLINE = chr(57347);
  var _INLINE_BASE = 57600;
  var _ONES = fields("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen " + "seventeen eighteen nineteen");
  var _TENS = fields("twenty thirty forty fifty sixty seventy eighty ninety");
  var _SCALES = ["thousand", "million", "billion", "trillion", "quadrillion", "quintillion"];
  var _ORDINAL = new Map([
    ["one", "first"],
    ["two", "second"],
    ["three", "third"],
    ["five", "fifth"],
    ["eight", "eighth"],
    ["nine", "ninth"],
    ["twelve", "twelfth"]
  ]);
  var _MONTHS = fields("January February March April May June July August September October November December");
  var _MONTH_NUMBER = new Map(_MONTHS.map((name, index) => [name.toLowerCase().slice(0, 3), index + 1]));
  var _MONTH_PATTERN = _MONTHS.join("|") + "|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec";
  var _DAY_NAMES = new Map([
    ["mon", "Monday"],
    ["tue", "Tuesday"],
    ["wed", "Wednesday"],
    ["thu", "Thursday"],
    ["fri", "Friday"],
    ["sat", "Saturday"],
    ["sun", "Sunday"]
  ]);
  var _DAY_PATTERN = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Thurs|Thur|Tues|Mon|Tue|Wed|Thu|Fri|Sat|Sun";
  var _CURRENCY = new Map([
    ["$", ["dollar", "dollars", "cent", "cents"]],
    ["£", ["pound", "pounds", "penny", "pence"]],
    ["€", ["euro", "euros", "cent", "cents"]],
    ["¥", ["yen", "yen", "", ""]],
    ["₹", ["rupee", "rupees", "paisa", "paise"]]
  ]);
  for (const [code, names] of [
    ["USD", _CURRENCY.get("$")],
    ["EUR", _CURRENCY.get("€")],
    ["GBP", _CURRENCY.get("£")],
    ["JPY", _CURRENCY.get("¥")],
    ["INR", _CURRENCY.get("₹")],
    ["CHF", ["Swiss franc", "Swiss francs", "centime", "centimes"]],
    ["CAD", ["Canadian dollar", "Canadian dollars", "cent", "cents"]],
    ["AUD", ["Australian dollar", "Australian dollars", "cent", "cents"]],
    ["CNY", ["yuan", "yuan", "", ""]]
  ]) {
    _CURRENCY.set(code, names);
  }
  var _CURRENCY_CODES = "USD|EUR|GBP|JPY|INR|CHF|CAD|AUD|CNY";
  var _SCALE_LETTER = new Map([["k", "thousand"], ["m", "million"], ["b", "billion"], ["bn", "billion"], ["t", "trillion"]]);
  var _FRACTION = new Map([[2, ["half", "halves"]], [4, ["quarter", "quarters"]]]);
  var _SYMBOL_WORDS = new Map([
    ["&", "and"],
    ["@", "at"],
    ["+", "plus"],
    ["=", "equals"],
    ["%", "percent"],
    ["×", "times"],
    ["÷", "divided by"],
    ["±", "plus or minus"],
    ["©", "copyright"],
    ["§", "section"],
    ["°", "degrees"],
    ["≥", "greater than or equal to"],
    ["≤", "less than or equal to"],
    ["≠", "not equal to"],
    ["≈", "approximately"],
    ["∞", "infinity"],
    ["√", "square root of"],
    ["π", "pi"]
  ]);
  var _COMPARISONS = new Map([[">=", "greater than or equal to"], ["<=", "less than or equal to"], ["!=", "not equal to"]]);
  var _INITIALISMS = new Set(fields("US IT AI ID UN EU UK LA AD BC AM PM OS PE PA MA LED SAT RIP ER"));
  var _SOUNDS = new Set(fields("sh shh ss zz hm hmm mm tsk psst pfft hmph psh pssh"));
  var _IS = chr(57350);
  var _COMPARED = compile(r\`(?P<gap>[ \\t]?)(?P<sign>>=|<=|!=|[<>≥≤≠])(?P=gap)\`);
  var _VALUE_BEFORE = compile(r\`(?:(?<![\\w.,])\\d[\\d.,]*%?|(?<![\\w'’.-])[A-Za-z]|[)\\]])$\`);
  var _VALUE_AFTER = compile(r\`(?:[-+]?[$£€¥₹]?\\d[\\d.,]*%?(?!\\w)|\\.\\d|[A-Za-z](?![\\w'’])|[(\\[])\`);
  var _CLAUSE_OPENERS = new Set(fields("if elif while when whenever where whether that because since as and or but so then think thinks " + "thought know knows say says said suppose assume means implies hence thus therefore although though " + "unless until once else also clearly obviously indeed here now again first next finally similarly " + "otherwise however moreover"));
  var _SIGN = r\`[<>+*/^≤≥≠≈×÷±]\`;
  var _SPACED_SIGN = r\` [<>+*≤≥≠≈×÷±] \`;
  var _NO_PHRASE = r\`(?![\\w'’-]|\\s+(?!(?:and|or|then|if|when|where|while|for|is|are|was|but|so|in|to)\\b)[A-Za-z])\`;
  var _LETTER_PLACES = [
    r\`(?<![\\w'’.-])(?P<letter>[Aakur])(?=\` + _IS + r\`?\\s?[<>!=]?=)\`,
    r\`[<>!=]?=\\s?(?P<letter>[Aakur])\` + _NO_PHRASE,
    r\`(?<![\\w'’.-])(?P<letter>[Aakur])(?=\` + _IS + r\`?\` + _SIGN + r\`(?:[\\w($]|\\.\\d))\`,
    r\`(?<=[\\w)\` + _IS + r\`]\` + _SIGN + r\`)(?<![Ww]/)(?P<letter>[Aakur])(?![\\w'’-])\`,
    r\`(?<![\\w'’.-])(?P<letter>[Aakur])(?=\` + _IS + r\`?\` + _SPACED_SIGN + r\`(?:[A-Za-z]|\\d[\\d.,]*)(?![\\w'’]))\`,
    r\`(?<![\\w'’.])(?:[A-Za-z]|\\d[\\d.,]*)\` + _IS + r\`?\` + _SPACED_SIGN + r\`(?P<letter>[Aakur])\` + _NO_PHRASE,
    r\`(?<=\\()(?P<letter>[Aakur])(?=\\)|, )\`,
    r\`(?<=, )(?P<letter>[Aakur])(?=\\))\`,
    r\`(?:(?<=\\s)|^)(?P<letter>[akur])(?=\\)\\s)\`
  ].map((pattern) => compile(pattern));
  var _ANGLES = compile(r\`(?<![\\w)\` + _END + _IS + r\`])<[A-Za-z0-9/!?][^<>(){}+*;|\\n]*>\` + r\`|(?<=[\\w\` + _END + _IS + r\`])<[^<>(){}+*;|\\n]{1,80}>(?![\\w$])\` + r\`|</?[A-Za-z][\\w-]+/?>\`);
  var _ANGLE_MARK = chr(57349);
  function _withoutAngles(text) {
    while (text.includes("<") && text.includes(">")) {
      const marked = _ANGLES.sub((match) => _ANGLE_MARK + match.group(0).slice(1, -1) + _ANGLE_MARK, text);
      if (marked === text)
        break;
      text = marked;
    }
    return text;
  }
  var _JOINED_COMPARISON = compile(r\`(?<=[\\w)\` + _END + _IS + r\`])[<>](?=[\\w(\` + _SPELL + r\`]|\\.\\d| minus \\d)\`);
  var _FIGURE_BEFORE = compile(r\`(?<![\\w.,])\\d[\\d.,]*%?$\`);
  var _FIGURE_AFTER = compile(r\`(?:\\d[\\d.,]*%?(?!\\w)|\\.\\d| minus \\d)\`);
  var _LETTER_BEFORE = compile(r\`(?:(?<![\\w'’.])[A-Za-z]|[)\` + _END + r\`])$\`);
  var _LETTER_AFTER = compile(r\`(?:[A-Za-z](?![\\w'’])|[(\` + _SPELL + r\`])\`);
  var _SENTENCE_STARTERS = new Set(fields("the he she it i we they this that there but and in on at a an if when what why how who my our " + "you then so now after before however"));
  var _YEAR_CONTEXT = new Set(fields("in since by from until till before after during around circa of year early late mid summer winter " + "spring fall autumn class"));
  var _CARDINAL_AFTER = new Set(fields("war chapter part book volume act scene section phase type class level stage title article " + "appendix world"));
  var _LABELLED = new Set(fields("plan vitamin grade type option class section part team group exhibit appendix point model series " + "hepatitis level"));
  var _ROMAN = new Map([
    ["II", 2],
    ["III", 3],
    ["IV", 4],
    ["VI", 6],
    ["VII", 7],
    ["VIII", 8],
    ["IX", 9],
    ["XI", 11],
    ["XII", 12],
    ["XIII", 13],
    ["XIV", 14],
    ["XV", 15],
    ["XVI", 16],
    ["XVIII", 18],
    ["XX", 20]
  ]);
  var _LEADING_APOSTROPHE = new Set(["'em", "'tis", "'twas", "'til", "'cause", "'bout", "'round", "'n"]);
  var _EMOJI = compile("[\\uD83C\\uDC00-\\uD83E\\uDEFF☀-➿\\uD83C\\uDDE6-\\uD83C\\uDDFF←-⇿⬀-⯿️‍⃣]+");
  var _EMOTICON = compile(r\`(?<![A-Za-z0-9])(?:[:;=]['^-]?[DPpOo3|/\\\\*\\]\\[}{><]+|[)(\\]\\[][-^']?[:;=]|<3+|</3|\\^_?\\^|-_-|[oO]_[oO]|>_<|T_T|\\\\o/|:'[()])(?![A-Za-z0-9])\` + r\`|[:;]['^-]?[)(]+\` + r\`|(?<![A-Za-z0-9)])=['^-]?[)(]+|=['^-]?[)(]+(?![A-Za-z0-9(.$-])\` + r\`|(?<=[A-Za-z]{2})<3+(?![.,]?\\d)\`);
  var _PHONE_WORDS = new Set(fields("call dial ring phone telephone tel mobile cell fax hotline text sms whatsapp"));
  var _PHONE_LINKS = new Set(fields("to on at or us me him her them back"));
  var _PIN_WORDS = new Set(fields("code pin extension ext passcode password zip postcode cvv cvc otp"));
  var _STRONG_WORDS = new Set(fields("number id reference ref serial account tracking booking confirmation"));
  var _WEAK_WORDS = new Set(fields("order ticket invoice case claim policy receipt transaction parcel shipment container payment " + "reservation membership customer batch lot item job issue bug request"));
  var _LINK_WORDS = new Set(fields("is was are were ends ending in with starts starting begins beginning"));
  var _NOT_COUNTED = new Set(fields("is was has does goes ships arrives departs leaves shows needs blocks remains includes contains " + "says reads starts ends closes opens runs takes comes this his its us as yes plus minus less"));
  var _NUMBERED = new Set(fields("ref reference serial account order invoice tracking part model phone tel fax id room flight case " + "ticket policy licence license booking customer vat tax reg registration"));
  var _DATE_BEFORE = new Set(fields("on dated due until till by since from before after for shipped delivered arriving arrives arrive " + "arrived expires expired ends ending starts starting begins beginning monday tuesday wednesday " + "thursday friday saturday sunday mon tue tues wed thu thur thurs fri sat sun"));
  var _CLASSIC_FRACTIONS = new Set([2, 3, 4, 5, 6, 8, 10, 16, 32, 64, 100]);
  var _RATIO_WORDS = new Set(fields("ratio ratios scale odds aspect mix split proportion"));
  var _DURATION_WORDS = new Set(fields("lasted took duration runtime recording video clip track lap pace length long"));
  var _CLOCK_WORDS = new Set(fields("window slot open opens opening hours shift session served service available booked appointment " + "delivery arrive arrives arriving"));
  var _CAPITAL_WORDS = new Set(fields("IN ON AT TO OF BY OR IS AS IF NO SO WE HE MY ME DO GO UP AN AM PM BE IT US THE AND FOR BUT NOT " + "ALL"));
  var _SHORT_WORDS = new Set(fields("my to in on of go up no do me we us it is at by be so or an as if he hi ok"));
  var _ZONES = "ET|CT|MT|PT|EST|EDT|CST|CDT|MST|MDT|PST|PDT|GMT|UTC|BST|CET|CEST|IST|AEST|AEDT|JST";
  var _SIZES = "XXXL|XXL|XXS|XL|XS|S|M|L";
  var _LENGTHS = "mm|cm|km|m|ft|in|inch|inches|feet|foot|metres?|meters?|yards?|yd|px|pixels?";
  var _VERSIONED = "version|ver|release|firmware|patch|kernel|build|python|node|nodejs|ios|ipados|macos|watchos|tvos|android|" + "chrome|firefox|safari|java|php|ruby|rust|swift|kotlin|golang|django|rails|react|angular|vue|docker|" + "kubernetes|ubuntu|debian|fedora|windows|linux|postgres|postgresql|mysql|redis|numpy|pytorch|tensorflow|cuda|" + "xcode|gcc|clang|unity|minecraft|typescript|bluetooth|usb|hdmi|opengl|vulkan|directx|" + "upgrade[ds]?|update[ds]?|downgrade[ds]?";
  var _SEPARATORS = new Map([
    [".", "dot"],
    ["/", "slash"],
    ["@", "at"],
    ["-", "dash"],
    ["_", "underscore"],
    [":", "colon"],
    ["=", "equals"],
    ["&", "and"],
    ["+", "plus"]
  ]);
  var _HALF_DAY = r\`(?:\\s?([AaPp])\\.[Mm]\\.?|\\s?([AaPp])[Mm]\\b)\`;
  var _AMOUNT = r\`(?P<whole>\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.(?P<fraction>\\d+))?\`;
  var _MONEY = compile(r\`(?:(?<![\\w.])(?P<minus>-)\\s?)?(?P<symbol>[$£€¥₹]|(?<![A-Za-z])(?:\` + _CURRENCY_CODES + r\`)(?![A-Za-z]))\\s?\` + r\`(?P<inner>-)?\` + _AMOUNT + r\`(?:\\s?(?P<scale>thousand|million|billion|trillion|bn|[kKmMbB])(?![A-Za-z]))?\`);
  var _SIGN_AFTER = r\`[$£€¥₹](?![\\w$£€¥₹])|(?:\` + _CURRENCY_CODES + r\`)(?![A-Za-z])\`;
  var _MONEY_AFTER = compile(r\`(?:(?<![\\w.])(?P<minus>-)\\s?)?(?<![\\w.,^])\` + r\`(?P<whole>\\d{1,3}(?:,\\d{3})+|[1-9]\\d{0,2}(?: \\d{3})+|\\d+)(?:\\.(?P<fraction>\\d+))?\` + r\`\\s?(?P<symbol>\` + _SIGN_AFTER + r\`)\`);
  var _RANGE_BEFORE_SIGN = compile(r\`(?<![\\w.,-])(\\d[\\d,]*(?:\\.\\d+)?)-(?=\\d[\\d,]*(?:\\.\\d+)?\\s?(?:\` + _SIGN_AFTER + r\`))\`);
  var _CONTINENTAL = compile(r\`(?<![\\w.,])([1-9]\\d{0,2}(?:\\.\\d{3})+),(\\d{1,2})(?!\\d|[.,]\\d)\`);
  var _COMMA_AFTER_SIGN = compile(r\`((?:[$£€¥₹]|(?<![A-Za-z])(?:\` + _CURRENCY_CODES + r\`))\\s?-?\\d+),(\\d{1,2})(?!\\d|[.,]\\d)\`);
  var _COMMA_BEFORE_SIGN = compile(r\`(?<![\\w.,])(\\d+),(\\d{1,2})(?=\\s?(?:%|\` + _SIGN_AFTER + r\`))\`);
  var _FORMULA_SIGN = chr(57348);
  var _FORMULA_END = compile(r\`(?<![\\w$])(?<!\\d\\s)\\$(?:(?=[^\\s\\d$.,;:!?)])[^$\\n]{0,80}\` + r\`|(?=\\d)[^$\\n]{0,80}[=^_\\\\{}+*/<>][^$\\n]{0,80}\` + r\`|(?=\\s)[^$\\n]{0,80}[=^_\\\\{}+*<>][^$\\n]{0,80})\\d\\s?\\$(?![\\w$])\`);
  var _VULGAR = compile(r\`(?<![\\d.,/])(?:(\\d+)\\s?)?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒])\`);
  var _ADDRESS = compile(r\`(?P<url>(?:https?://|www\\.)[^\\s<>\\"']+)\` + r\`|(?P<mail>[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+)\` + r\`|(?P<file>(?<![\\w@./-])(?P<folder>/?(?:[\\w~-]+/)+)?(?P<stem>[\\w-]+(?:\\.[\\w-]+)*)\\.(?P<ending>[A-Za-z][A-Za-z0-9]{0,9})\` + r\`(?![\\w-])(?P<path>/[^\\s<>\\"']*)?)\`);
  var _DAY_RANGE = compile(r\`\\b(\` + _DAY_PATTERN + "|" + _MONTH_PATTERN + r\`)\\b(\\.?)\\s?[-–]\\s?(\` + _DAY_PATTERN + "|" + _MONTH_PATTERN + r\`)\\b(\\.?)\`);
  var _RATIO = compile(r\`(?<![\\d:.,])(\\d{1,3}):(\\d{1,3}(?:,\\d{3})+|\\d+)(?![\\d:]|[.,]\\d)\`);
  var _CODE = compile(r\`(?<![\\w.,/-])(#)?([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)(?![\\w-]|[.,]\\d)\`);
  var _SLASHED = compile(r\`(?<![\\w.,/-])(\\d+(?:/\\d+){2,})(?![\\w/]|[.,]\\d)\`);
  var _GROUPED = compile(r\`(?<![\\w.,:/#+-])(?P<plus>\\+)?(?:(?P<lead>[A-Z]{2}) )?\` + r\`(?P<core>[A-Z0-9]*\\d[A-Z0-9]*(?: [A-Z0-9]*\\d[A-Z0-9]*)+)\` + r\`(?(lead)(?: (?P<trail>[A-Z]{2})(?![\\w]))?)\` + r\`(?![\\w]|[.,:/-]\\d|\\s?[%°])\`);
  var _GLUED = compile(r\`(?<![\\w'.])(?=[A-Za-z0-9]*[A-Za-z])(?=[A-Za-z0-9]*\\d)[A-Za-z0-9]+(?![\\w']|\\.\\d)\`);
  var _ACCENT_DECIDES = new Map([
    ["résumé", "R EH1 Z AH0 M EY2"],
    ["resumé", "R EH1 Z AH0 M EY2"],
    ["exposé", "EH2 K S P OW0 Z EY1"],
    ["rosé", "R OW0 Z EY1"],
    ["pâté", "P AA0 T EY1"],
    ["maté", "M AA1 T EY2"],
    ["saké", "S AA1 K EY2"],
    ["lamé", "L AA0 M EY1"]
  ]);
  var _ACCENTED = compile(r\`\\b(\` + [..._ACCENT_DECIDES.keys()].join("|") + r\`)(s?)\\b\`, IGNORECASE);
  var _LETTER_FORMS = new Map([
    ["ß", "ss"],
    ["æ", "ae"],
    ["Æ", "Ae"],
    ["œ", "oe"],
    ["Œ", "Oe"],
    ["ø", "o"],
    ["Ø", "O"],
    ["đ", "d"],
    ["ł", "l"],
    ["Ł", "L"]
  ]);
  function _plainLetter(char) {
    if (isascii(char) || !isalpha(char))
      return char;
    if (_LETTER_FORMS.has(char))
      return _LETTER_FORMS.get(char);
    const base = chars(char.normalize("NFKD")).filter((c) => !combining(c)).join("");
    return isascii(base) && isalpha(base) ? base : char;
  }
  function cardinal(number) {
    if (number < 0)
      return "minus " + cardinal(-number);
    if (number < 20)
      return _ONES[number];
    if (number < 100) {
      const [tens, ones] = divmod(number, 10);
      return _TENS[tens - 2] + (ones ? " " + _ONES[ones] : "");
    }
    if (number < 1000) {
      const [hundreds, rest] = divmod(number, 100);
      return _ONES[hundreds] + " hundred" + (rest ? " " + cardinal(rest) : "");
    }
    let left = BigInt(number);
    if (left >= 1000n ** BigInt(_SCALES.length + 1))
      return digits(String(left));
    const parts = [];
    for (let power = _SCALES.length;power > 0; power--) {
      const count = Number(left / 1000n ** BigInt(power));
      left %= 1000n ** BigInt(power);
      if (count)
        parts.push(cardinal(count) + " " + _SCALES[power - 1]);
    }
    if (left)
      parts.push(cardinal(Number(left)));
    return parts.join(" ");
  }
  function ordinal(number) {
    const words = cardinal(number).split(" ");
    const last = words[words.length - 1];
    words[words.length - 1] = _ORDINAL.get(last) || (last.endsWith("y") ? last.slice(0, -1) + "ieth" : last + "th");
    return words.join(" ");
  }
  function digits(text, zero = "zero") {
    return chars(text).filter(isdigit).map((c) => c === "0" ? zero : _ONES[int(c)]).join(" ");
  }
  function year(number) {
    if (!(1000 <= number && number <= 2999))
      return cardinal(number);
    const [high, low] = divmod(number, 100);
    if (low === 0)
      return high % 10 === 0 ? cardinal(number) : cardinal(high) + " hundred";
    if (high === 20 && low < 10)
      return "two thousand " + _ONES[low];
    return cardinal(high) + (low < 10 ? " oh " + _ONES[low] : " " + cardinal(low));
  }
  function pairs(number) {
    const [high, low] = divmod(number, 100);
    if (!(100 <= number && number <= 9999) || low === 0 && (high < 10 || high % 10 === 0))
      return cardinal(number);
    if (low === 0)
      return cardinal(high) + " hundred";
    return cardinal(high) + (low < 10 ? " oh " + _ONES[low] : " " + cardinal(low));
  }
  function numberWords(text) {
    const [whole, , fraction] = partition(text.replaceAll(",", ""), ".");
    if (fraction)
      return (whole ? cardinal(int(whole)) : "") + " point " + digits(fraction);
    if (len(whole) > 1 && whole.startsWith("0") || len(whole) > 18)
      return digits(whole);
    return cardinal(int(whole));
  }
  function duration(hours, minutes, seconds) {
    const parts = [[hours, "hour"], [minutes, "minute"], [seconds, "second"]].filter(([count]) => count).map(([count, name]) => \`\${cardinal(count)} \${count === 1 ? name : name + "s"}\`);
    if (parts.length < 2)
      return parts.length ? parts[0] : "zero seconds";
    return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
  }
  function _pluralOf(words) {
    let [head, , last] = rpartition(words, " ");
    last = last.endsWith("y") ? last.slice(0, -1) + "ies" : last + "s";
    return (head ? head + " " : "") + last;
  }
  function _fractionWords(top, bottom, article = false) {
    const [one, many] = _FRACTION.get(bottom) || [ordinal(bottom), ordinal(bottom) + "s"];
    if (top !== 1)
      return \`\${cardinal(top)} \${many}\`;
    return (article ? "aeiou".includes(one[0]) ? "an " : "a " : "one ") + one;
  }
  function _versionPart(part) {
    return len(part) > 2 ? digits(part) : numberWords(part);
  }
  function _minor(part) {
    return part.startsWith("0") ? digits(part, "oh") : cardinal(int(part));
  }
  function _shortNumber(text) {
    if (text.startsWith("0"))
      return false;
    const rest = chars(text).slice(1);
    return len(text) <= 2 || rest.length > 0 && rest.every((c) => c === "0");
  }
  function _spelled(letters) {
    return \`\${_SPELL}\${letters}\${_END}\`;
  }
  function _before(text, position, count = 4) {
    const clause = split(r\`[.!?;…]\\s|[()\\"]\`, tail(text.slice(0, position), 80)).at(-1);
    return findall(r\`[A-Za-z]+\`, clause).map((word) => word.toLowerCase()).slice(-count);
  }
  function _identifier(text, position) {
    const words = _before(text, position);
    if (!words.length)
      return null;
    if (_PHONE_WORDS.has(words.at(-1)) || _PHONE_LINKS.has(words.at(-1)) && words.slice(-3, -1).some((word) => _PHONE_WORDS.has(word))) {
      return "phone";
    }
    let index = words.length - 1;
    while (index > 0 && _LINK_WORDS.has(words[index]))
      index -= 1;
    for (const [kind, group] of [["phone", _PHONE_WORDS], ["pin", _PIN_WORDS], ["strong", _STRONG_WORDS], ["weak", _WEAK_WORDS]]) {
      if (group.has(words[index]))
        return kind;
    }
    return words.at(-1) === "enter" ? "enter" : null;
  }
  function _decimalComma(text) {
    return fullmatch(r\`\\d+,\\d{1,2}\`, text) ? text.replaceAll(",", ".") : text;
  }
  function _addressDigits(text) {
    if (len(text) <= 2 && !(len(text) === 2 && text[0] === "0"))
      return cardinal(int(text));
    if (len(text) === 4 && 1900 <= int(text) && int(text) <= 2099)
      return year(int(text));
    return digits(text);
  }

  class Normalizer {
    constructor(isWord = null) {
      this.isWord = isWord || (() => true);
      this.abbreviations = new Map(rows("abbreviations.txt").map(([, columns]) => [columns[0], [columns[1], columns[2]]]));
      const short = [...this.abbreviations.keys(), "st", "dr"].filter((key) => len(key) === 2);
      const titles = [...new Set(short.flatMap((key) => [key[0].toUpperCase() + key.slice(1).toLowerCase(), key.toUpperCase()]))].sort(compare).join("|");
      const part = r\`(?:[A-Za-z]|(?!(?:\` + titles + r\`)\\.)[A-Z][A-Za-z])\\.\`;
      const last = r\`(?:(?:(?<=[a-z]\\.)[a-z]|(?<=[A-Z]\\.)[A-Z])(?![A-Za-z\\d]))\`;
      this._dottedForm = compile(r\`\\b(?:(?:\` + part + r\`){2,}\` + last + r\`?\` + r\`|(?:[A-Z]|(?!(?:\` + titles + r\`)\\.)[B-DF-HJ-NP-TV-Z][b-df-hj-np-tv-z])\\.[A-Z](?![A-Za-z\\d])\` + r\`|(?:[Ee]\\.[Gg]|[Ii]\\.[Ee])(?![A-Za-z\\d]))\`);
      this.units = new Map;
      this.exactUnits = new Map;
      for (const [, columns] of rows("units.txt")) {
        if (columns.length > 3 && columns[3] === "exact")
          this.exactUnits.set(columns[0], [columns[1], columns[2]]);
        else
          this.units.set(columns[0].toLowerCase(), [columns[1], columns[2]]);
      }
      this.chat = new Map;
      this.replies = new Set;
      for (const [number, columns] of rows("chat.txt")) {
        if (columns.length > 2 && !(columns.length === 3 && columns[2] === "alone")) {
          throw error("ValueError", \`chat.txt line \${number}: after the words to say there can only be "alone"\`);
        }
        this.chat.set(columns[0], columns.length > 1 ? columns[1] : "-");
        if (columns.length > 2)
          this.replies.add(columns[0]);
      }
      this.endings = mapping("endings.txt");
      const names = [...new Set([...this.units.keys(), ...this.exactUnits.keys()].map(escape))].sort((a, b) => len(b) - len(a) || compare(a, b));
      this._unitNames = names.join("|");
      this._unit = compile(r\`(?<![\\w.])(\\d(?:[\\d,]*\\d)?(?:\\.\\d+)?)(?:[-–](\\d(?:[\\d,]*\\d)?(?:\\.\\d+)?))?\\s?(\` + this._unitNames + r\`)(?![A-Za-z])(\\.(?=\\s+(?-i:[a-z])))?\`, IGNORECASE);
      this._area = compile(r\`(?<![\\w.])(\\d[\\d,]*(?:\\.\\d+)?)\\s?(km|cm|mm|m|ft|mi|yd|in)([²³])\`);
      this._areaPlain = compile(r\`(?<![\\w.])(\\d[\\d,]*(?:\\.\\d+)?)\\s?(km|cm|mm|m|ft)([23])(?![\\w])\`);
      this.inline = [];
      this.dayFirst = false;
      this.dated = false;
    }
    _amount(symbol, whole, fraction, scale) {
      const [one, many, cent, cents] = _CURRENCY.get(symbol);
      if (scale) {
        scale = _SCALE_LETTER.get(scale.toLowerCase()) || scale.toLowerCase();
        return \`\${numberWords(whole + (fraction ? "." + fraction : ""))} \${scale} \${many}\`;
      }
      if (fraction && (len(fraction) > 2 || !cent))
        return \`\${numberWords(whole + "." + fraction)} \${many}\`;
      const amount = int(whole), change = int(ljust(fraction || "0", 2, "0"));
      const parts = [];
      if (amount || !change)
        parts.push(\`\${cardinal(amount)} \${amount === 1 ? one : many}\`);
      if (change && cent)
        parts.push(\`\${cardinal(change)} \${change === 1 ? cent : cents}\`);
      return parts.join(" and ");
    }
    static _continental(match) {
      const groups = match.group(1).split(".");
      if (groups.length === 4 && groups.every((group) => int(group) <= 255))
        return match.group(0);
      return groups.join(",") + "." + match.group(2);
    }
    _money(match) {
      const found = match.groupdict();
      const whole = found["whole"].replaceAll(",", "").replaceAll(" ", "");
      const words = this._amount(found["symbol"], whole, found["fraction"], found["scale"]);
      return (found["minus"] || found["inner"] ? " minus " : " ") + words + " ";
    }
    static _halfDay(match2, dotted, plain) {
      if (!(dotted || plain))
        return "";
      const following = lstrip(match2.string.slice(match2.end()));
      const first = match(r\`[A-Za-z']+\`, following);
      const closes = Boolean(dotted) && match2.group(0).endsWith(".") && (!following || isupper(charAt(following, 0)) && first !== null && _SENTENCE_STARTERS.has(first.group(0).toLowerCase()));
      return \`\${_SPELL}\${(dotted || plain).toUpperCase()}M\${_END}\${closes ? " ." : ""} \`;
    }
    _time(match2) {
      const hour = int(match2.group(1)), minute = int(match2.group(2)), second = match2.group(3);
      const half = match2.group(4) || match2.group(5);
      const before = _before(match2.string, match2.start(), 3);
      if (second !== null && !half && !(before.length && before.at(-1) === "at")) {
        return \` \${duration(hour, minute, int(second))} \`;
      }
      if (hour > 24 && second === null && !half) {
        const after = match(r\`\\s*([A-Za-z]+)\`, match2.string.slice(match2.end()));
        if (before.some((word) => _DURATION_WORDS.has(word)) || after && _DURATION_WORDS.has(after.group(1).toLowerCase())) {
          return \` \${duration(0, hour, minute)} \`;
        }
        return \` \${cardinal(hour)} \${minute < 10 ? "oh " : ""}\${cardinal(minute)} \`;
      }
      if (hour > 24)
        return match2.group(0);
      let words = cardinal(hour);
      if (minute === 0) {
        if (!half) {
          if (hour === 0) {
            words = "midnight";
          } else if (hour > 12) {
            words += " hundred";
          } else {
            words += " o'clock";
          }
        }
      } else {
        words += (minute < 10 ? " oh " : " ") + cardinal(minute);
      }
      if (second)
        words += " and " + cardinal(int(second)) + (int(second) === 1 ? " second" : " seconds");
      return \` \${words} \` + Normalizer._halfDay(match2, match2.group(4), match2.group(5));
    }
    _dotTimes(match2) {
      const following = match2.string.slice(match2.end());
      if (int(match2.group(1)) > 23 || int(match2.group(4)) > 23 || !_before(match2.string, match2.start()).some((word) => _CLOCK_WORDS.has(word)) || match(r\`\\s?(?:%|percent|million|billion|\` + this._unitNames + r\`)(?![A-Za-z])\`, following, IGNORECASE)) {
        return match2.group(0);
      }
      return \`\${match2.group(1)}:\${match2.group(2)}\${match2.group(3)}\${match2.group(4)}:\${match2.group(5)}\`;
    }
    _ratio(match2) {
      const first = match2.group(1), second = match2.group(2);
      if (len(first) <= 2 && len(second) === 2 && "012345".includes(second[0])) {
        const after = match(r\`\\s*([A-Za-z]+)\`, match2.string.slice(match2.end()));
        if (!(_before(match2.string, match2.start(), 3).some((word) => _RATIO_WORDS.has(word)) || after && _RATIO_WORDS.has(after.group(1).toLowerCase()))) {
          return match2.group(0);
        }
      }
      return \` \${numberWords(first)} to \${numberWords(second)} \`;
    }
    _date(month, day, yearText = null, the = false) {
      if (!(1 <= month && month <= 12) || !(1 <= day && day <= 31))
        return null;
      let words = the ? \`the \${ordinal(day)} of \${_MONTHS[month - 1]}\` : \`\${_MONTHS[month - 1]} \${ordinal(day)}\`;
      if (yearText) {
        words += " " + (len(yearText) === 4 ? year(int(yearText)) : (int(yearText) < 10 ? "oh " : "") + cardinal(int(yearText)));
      }
      return \` \${words} \`;
    }
    _slashDate(match) {
      let first = int(match.group(1)), second = int(match.group(2));
      if (first > 12 && 12 >= second || this.dayFirst && second <= 12)
        [first, second] = [second, first];
      return this._date(first, second, match.group(3)) || match.group(0);
    }
    _dotDate(match) {
      let day = int(match.group(1)), month = int(match.group(2));
      if (month > 12 && 12 >= day)
        [day, month] = [month, day];
      return this._date(month, day, match.group(3)) || match.group(0);
    }
    _dayMonth(match) {
      const month = match.group(2);
      const spoken = this._date(_MONTH_NUMBER.get(month.toLowerCase().slice(0, 3)), int(match.group(1)), match.group(4), true);
      if (spoken === null)
        return match.group(0);
      return spoken + (match.group(3) && _MONTHS.includes(month) ? ". " : "");
    }
    _daysOfMonth(match) {
      const monthFirst = isalpha(charAt(match.group(1), 0));
      let [month, first, second] = monthFirst ? [match.group(1), match.group(2), match.group(3)] : [match.group(3), match.group(1), match.group(2)];
      first = int(first);
      second = int(second);
      if (!(1 <= first && first <= 31 && 1 <= second && second <= 31))
        return match.group(0);
      const name = _MONTHS[_MONTH_NUMBER.get(month.toLowerCase().slice(0, 3)) - 1];
      const words = monthFirst ? \`\${name} \${ordinal(first)} to \${ordinal(second)}\` : \`the \${ordinal(first)} to the \${ordinal(second)} of \${name}\`;
      return \` \${words}\${match.group(4) ? " " + year(int(match.group(4))) : ""} \`;
    }
    _dayRange(match2) {
      const names = [];
      for (const name of [match2.group(1), match2.group(3)]) {
        const key = name.toLowerCase();
        names.push(this.abbreviations.has(key) ? this.abbreviations.get(key)[1] : _DAY_NAMES.get(key) ?? name);
      }
      const following = lstrip(match2.string.slice(match2.end()));
      const first = match(r\`[A-Za-z']+\`, following);
      const ends = Boolean(match2.group(4)) && (!following || isupper(charAt(following, 0)) && first !== null && _SENTENCE_STARTERS.has(first.group(0).toLowerCase()));
      return \`\${names[0]} to \${names[1]}\${ends ? " ." : ""}\`;
    }
    _shortDate(match) {
      const firstText = match.group(1), secondText = match.group(2);
      if (len(firstText) > 2 || len(secondText) > 2)
        return null;
      let first = int(firstText), second = int(secondText);
      const before = _before(match.string, match.start());
      if (1 <= first && first <= 12 && 20 <= second && second <= 49 && before.includes("card")) {
        return \` \${_MONTHS[first - 1]} \${year(2000 + second)} \`;
      }
      const last = before.length ? before.at(-1) : "";
      const classic = first < second && _CLASSIC_FRACTIONS.has(second);
      const zero = len(firstText) === 2 && firstText[0] === "0" || len(secondText) === 2 && secondText[0] === "0";
      if (!(zero || 12 < first && first <= 31 && second <= 12 && !(first === 24 && second === 7) || _DATE_BEFORE.has(last) && (!classic || last === "on") || this.dated && !classic && first !== second)) {
        return null;
      }
      if (first > 12 || this.dayFirst && second <= 12)
        [first, second] = [second, first];
      return this._date(first, second);
    }
    _fraction(match) {
      const spoken = this._shortDate(match);
      if (spoken)
        return spoken;
      const top = int(match.group(1)), bottom = int(match.group(2));
      if (top === 24 && bottom === 7 || top === bottom)
        return \` \${cardinal(top)} \${cardinal(bottom)} \`;
      if (!(0 < top && top < 100) || !(1 < bottom && bottom <= 100))
        return \` \${cardinal(top)} over \${cardinal(bottom)} \`;
      return \` \${_fractionWords(top, bottom)} \`;
    }
    _mixedFraction(match) {
      const top = int(match.group(2)), bottom = int(match.group(3));
      if (!(0 < top && top < bottom))
        return match.group(0);
      return \` \${numberWords(match.group(1))} and \${_fractionWords(top, bottom, true)} \`;
    }
    _vulgar(match) {
      const [top, bottom] = match.group(2).normalize("NFKC").split("⁄").map((part) => int(part));
      if (match.group(1) === null)
        return \` \${top}/\${bottom} \`;
      return \` \${cardinal(int(match.group(1)))} and \${_fractionWords(top, bottom, true)} \`;
    }
    _phone(match) {
      const groups = match.groups().filter((g) => g);
      return " " + groups.map((g) => g === "800" ? "eight hundred" : digits(g, "oh")).join(", ") + " ";
    }
    _measure(match2) {
      const unit = match2.group(3);
      const names = this.exactUnits.get(unit) || this.units.get(unit.toLowerCase());
      if (names === undefined || len(unit) === 1 && ["-", "'", "/"].includes(charAt(match2.string, match2.end(3)))) {
        return match2.group(0);
      }
      if (unit === "p" && isspace(charBefore(match2.string, match2.end(3) - 1)) && match(r\`\\.\\s?\\d\`, match2.string.slice(match2.end(3)))) {
        return match2.group(0);
      }
      const [one, many] = names;
      const value = _decimalComma(match2.group(1)), upper = match2.group(2) && _decimalComma(match2.group(2));
      if (upper)
        return \` \${numberWords(value)} to \${numberWords(upper)} \${many} \`;
      return \` \${numberWords(value)} \${["1", "1.0"].includes(value) ? one : many} \`;
    }
    _square(match) {
      const unit = match.group(2);
      const names = new Map([["in", ["inch", "inches"]]]).get(unit) || this.exactUnits.get(unit) || this.units.get(unit);
      if (names === undefined)
        throw error("KeyError", unit);
      const [one, many] = names;
      const kind = "²2".includes(match.group(3)) ? "square" : "cubic";
      const value = _decimalComma(match.group(1));
      return \` \${numberWords(value)} \${kind} \${["1", "1.0"].includes(value) ? one : many} \`;
    }
    _counted(text, end) {
      const after = match(r\`\\s*([A-Za-z]+)\`, text.slice(end));
      if (!after)
        return false;
      const word = after.group(1).toLowerCase();
      if (["people", "men", "women", "children", "feet", "miles"].includes(word))
        return true;
      return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") && !_NOT_COUNTED.has(word) && this.isWord(word.slice(0, -1));
    }
    _number(match2, text) {
      const value = match2.group(0);
      const plain = value.replaceAll(",", "");
      if (!plain.includes(".") && !value.includes(",") && !plain.startsWith("0") && len(plain) > 2) {
        const kind = _identifier(text, match2.start());
        const limit = new Map([["phone", 3], ["pin", 3], ["strong", 4], ["enter", 4], ["weak", 5]]).get(kind) ?? 7;
        if (len(plain) >= limit && !(kind === null && plain.endsWith("000")) && !(kind === "enter" && len(plain) === 4 && 1900 <= int(plain) && int(plain) <= 2099) && !([null, "phone", "weak"].includes(kind) && this._counted(text, match2.end()))) {
          return \` \${digits(plain, kind === "phone" ? "oh" : "zero")} \`;
        }
      }
      if (!plain.includes(".") && !value.includes(",") && len(plain) === 4 && !plain.startsWith("0")) {
        const number = int(plain);
        const before = findall(r\`[A-Za-z]+\`, tail(text.slice(0, match2.start()), 24));
        const after = match(r\`\\s*([A-Za-z]+)\`, text.slice(match2.end()));
        const counted = Boolean(after) && search(r\`(?:[^s]s|people|men|women|children|feet|miles)$\`, after.group(1).toLowerCase()) !== null;
        const dated = Boolean(before.length) && (_YEAR_CONTEXT.has(before.at(-1).toLowerCase()) || _MONTH_NUMBER.has(before.at(-1).toLowerCase().slice(0, 3)));
        const model = search(r\`(?<![A-Za-z])([A-Z]{2,5}) $\`, text.slice(0, match2.start()));
        if (model && !_CAPITAL_WORDS.has(model.group(1)) && !counted)
          return \` \${pairs(number)} \`;
        if (1100 <= number && number <= 1999 || 2000 <= number && number <= 2099 && (dated || !counted))
          return \` \${year(number)} \`;
      }
      return \` \${numberWords(value)} \`;
    }
    _readsAsWord(letters) {
      const lower = letters.toLowerCase();
      if (lower.length < 3 || !this.isWord(lower))
        return false;
      return lower.length > 3 || ["s", "es", "ed", "ing"].some((ending) => this.isWord(lower + ending));
    }
    static _alnum(group, zero = "zero") {
      return findall(r\`[A-Za-z]+|\\d+\`, group).map((run) => isdigit(run) ? digits(run, zero) : _spelled(run)).join(" ");
    }
    static _digitGroups(groups, zero = "zero") {
      if (groups.every((group) => _shortNumber(group) && len(group) <= 2)) {
        return groups.map((group) => cardinal(int(group))).join(" , ");
      }
      return groups.map((group) => digits(group, zero)).join(" , ");
    }
    _codeWords(groups, match) {
      const token = groups.join("-");
      if (!chars(token).some((char) => isdigit(char)))
        return null;
      const kinds = groups.map((g) => isdigit(g) ? "d" : chars(g).some((c) => isdigit(c)) ? "m" : isupper(g) ? "u" : "l");
      if (kinds.every((kind) => kind === "d")) {
        if (groups.length === 2) {
          const years = groups.every((g) => len(g) === 4 && 1000 <= int(g) && int(g) <= 2100);
          if (!(match.group(1) || groups.some((g) => len(g) > 1 && g[0] === "0") || Math.min(...groups.map((g) => len(g))) >= 4 && !years || ["strong", "pin"].includes(_identifier(match.string, match.start())))) {
            return null;
          }
        }
        return Normalizer._digitGroups(groups);
      }
      if (groups.length === 2 && kinds[1] === "d" && "ul".includes(kinds[0])) {
        const [letters, number] = groups;
        if (kinds[0] === "l" && len(letters) > 1 || this._readsAsWord(letters))
          return null;
        if (_shortNumber(number))
          return \`\${_spelled(letters)} \${cardinal(int(number))}\`;
        return \`\${_spelled(letters)} , \${digits(number)}\`;
      }
      if (groups.length === 2 && kinds[0] === "d" && (kinds[1] === "l" || len(groups[1]) === 1 || fullmatch(r\`\\d+[A-Za-z]+\`, groups[1]))) {
        return null;
      }
      if (groups.some((g, index) => kinds[index] === "l" && len(g) > 2 || kinds[index] === "m" && fullmatch(r\`\\d+(?:s|st|nd|rd|th)\`, g))) {
        return null;
      }
      if (!chars(token).some((char) => isupper(char)) && (kinds.includes("l") || kinds.some((kind) => kind === "m"))) {
        return null;
      }
      const parts = [];
      groups.forEach((group, index) => {
        const kind = kinds[index];
        if (kind === "d") {
          parts.push(digits(group));
        } else if (kind === "m") {
          parts.push(Normalizer._alnum(group));
        } else if (len(group) > 3 && this.isWord(group.toLowerCase())) {
          parts.push(group);
        } else {
          parts.push(len(group) <= 5 ? _spelled(group) : group);
        }
      });
      return parts.join(" , ");
    }
    _code(match) {
      const words = this._codeWords(match.group(2).split("-"), match);
      if (words === null)
        return match.group(0);
      return (match.group(1) ? " number " : " ") + words + " ";
    }
    _grouped(match2) {
      const text = match2.string, plus = match2.group("plus");
      let lead = match2.group("lead"), trail = match2.group("trail");
      const core = match2.group("core").split(" ");
      let head = "", tail = "";
      if (_CAPITAL_WORDS.has(lead)) {
        [head, tail, lead, trail] = [lead + " ", trail ? " " + trail : "", null, null];
      }
      const kind = _identifier(text, match2.start());
      const pure = core.every((part) => isdigit(part));
      if (pure && !plus && !lead) {
        const following = text.slice(match2.end());
        const amount = this._counted(text, match2.end()) || match(r\`\\s?(?:\` + this._unitNames + r\`)(?![A-Za-z])\`, following, IGNORECASE) !== null;
        if (kind === null && core[0][0] !== "0" && len(core[0]) <= 3 && core.slice(1).every((part) => len(part) === 3) && (core.at(-1) === "000" || amount && core.length > 2)) {
          return head + core.join(",") + tail;
        }
        if (!(kind || len(core[0]) > 1 && core[0][0] === "0" || core.length > 2 && core.some((part) => len(part) > 2))) {
          return match2.group(0);
        }
      } else if (!pure && !lead && !plus && kind === null) {
        return match2.group(0);
      }
      const zero = plus || kind === "phone" || pure && core[0][0] === "0" && core.reduce((sum, part) => sum + len(part), 0) >= 10 ? "oh" : "zero";
      let spoken;
      if (pure) {
        spoken = Normalizer._digitGroups(core, zero);
      } else {
        spoken = core.map((part) => isdigit(part) ? digits(part, zero) : Normalizer._alnum(part, zero)).join(" , ");
      }
      if (lead)
        spoken = \`\${_spelled(lead)} , \${spoken}\`;
      if (trail)
        spoken = \`\${spoken} , \${_spelled(trail)}\`;
      return head + (plus ? " plus " : " ") + spoken + " " + tail;
    }
    _glued(match) {
      const out = [];
      for (const run of findall(r\`[A-Za-z]+|\\d+\`, match.group(0))) {
        if (isdigit(run)) {
          out.push(_shortNumber(run) ? cardinal(int(run)) : digits(run));
        } else if (len(run) === 1 || (isupper(run) || len(run) <= 3) && !this._readsAsWord(run)) {
          out.push(_spelled(run));
        } else {
          out.push(run);
        }
      }
      return " " + out.join(" ") + " ";
    }
    _addressPart(part) {
      const lower = part.toLowerCase();
      if (len(part) > 1 && this.isWord(lower) && (len(part) > 2 || _SHORT_WORDS.has(lower)))
        return part;
      return len(part) <= 3 ? _spelled(part) : part;
    }
    _spokenAddress(core) {
      const pieces = findall(r\`[A-Za-z]+|\\d+|.\`, core);
      const mail = core.includes("@");
      let host = false;
      const out = [];
      pieces.forEach((piece, index) => {
        const following = index + 1 < pieces.length ? pieces[index + 1] : "";
        if (piece === "@")
          host = true;
        if (isdigit(piece)) {
          out.push(_addressDigits(piece));
        } else if (!isalpha(piece)) {
          out.push(_SEPARATORS.get(piece) ?? "");
        } else if (index && pieces[index - 1] === "." && (host || !mail) && (["", "/", ":", "?", "#"].includes(following) || len(piece) <= 3 && (this.endings.has(piece.toLowerCase()) || !this.isWord(piece.toLowerCase())))) {
          out.push(this.endings.get(piece.toLowerCase()) === "word" ? piece.toLowerCase() : _spelled(piece));
        } else {
          let letters = "";
          for (const part of findall(r\`[A-Z]?[a-z]+|[A-Z]+(?![a-z])\`, piece)) {
            const spoken = this._addressPart(part);
            if (spoken.startsWith(_SPELL)) {
              letters += part;
              continue;
            }
            if (letters) {
              out.push(_spelled(letters));
              letters = "";
            }
            out.push(spoken);
          }
          if (letters)
            out.push(_spelled(letters));
        }
      });
      return out.filter((piece) => piece).join(" ");
    }
    _address(match) {
      const whole = match.group(0);
      const text = rstrip(whole, ".,;:!?)");
      const tail = whole.slice(text.length);
      if (match.group("file")) {
        const ending = match.group("ending");
        const known = this.endings.has(ending.toLowerCase());
        const marked = Boolean(match.group("folder") || match.group("path")) || match.group("stem").includes("_");
        if (!(known || marked && len(ending) <= 5 && (islower(ending) || isupper(ending)) && !this.isWord(ending.toLowerCase()))) {
          return whole;
        }
      }
      const core = rstrip(sub(r\`^(?:https?://)?(?:www\\.)?\`, "", text), "/");
      return \` \${this._spokenAddress(core)} \${tail}\`;
    }
    _chatForm(match) {
      const said = this.chat.get(match.group(0).toLowerCase());
      if (said === undefined)
        return match.group(0);
      if (said === "-")
        return " ";
      return " " + fields(said).map((part) => part.startsWith("*") ? \`\${_SPELL}\${part.slice(1)}\${_END}\` : part).join(" ") + " ";
    }
    _inline(match) {
      const symbols = fields(match.group(2));
      if (!symbols.length || symbols.every((symbol) => len(symbol) === 1 && isascii(symbol)))
        return match.group(0);
      let phones;
      try {
        phones = isArpabet(symbols) ? convert("", symbols) : fromText(symbols.join(" "));
      } catch {
        return match.group(0);
      }
      this.inline.push([match.group(1) || "", phones]);
      return \` \${_INLINE}\${chr(_INLINE_BASE + this.inline.length - 1)}\${_INLINE} \`;
    }
    _dotted(match2, text) {
      const letters = match2.group(0).replaceAll(".", "");
      const key = letters.toLowerCase();
      const following = lstrip(text.slice(match2.end()));
      let words;
      if (key === "eg") {
        words = "for example";
      } else if (key === "ie") {
        words = "that is";
      } else {
        words = \`\${_SPELL}\${letters.toUpperCase()}\${_END}\`;
      }
      const first = match(r\`[A-Za-z']+\`, following);
      const endsSentence = !following || isupper(charAt(following, 0)) && first && _SENTENCE_STARTERS.has(first.group(0).toLowerCase());
      return \` \${words}\${endsSentence && match2.group(0).endsWith(".") ? " ." : ""} \`;
    }
    _abbreviation(match2, text) {
      const token = match2.group(1), stop = match2.group(2);
      const key = token.toLowerCase();
      const following = text.slice(match2.end());
      const nextWord = match(r\`\\s*([A-Za-z]+|\\d)\`, following);
      const capitalNext = Boolean(nextWord) && isupper(nextWord.group(1)[0]);
      const capitalBefore = search(r\`[A-Z][a-z]+\\s+$\`, text.slice(0, match2.start())) !== null;
      if (["st", "dr"].includes(key) && isupper(token[0])) {
        if (capitalNext && (stop || key === "dr"))
          return key === "st" ? " saint " : " doctor ";
        if (capitalBefore && stop)
          return (key === "st" ? " street" : " drive") + (!strip(following) ? " ." : " ");
        return match2.group(0);
      }
      if (!this.abbreviations.has(key))
        return match2.group(0);
      let [when, words] = this.abbreviations.get(key);
      const numberNext = Boolean(nextWord) && isdigit(nextWord.group(1));
      if (when === "title") {
        if (!(isupper(token[0]) && (capitalNext || stop)))
          return match2.group(0);
      } else if (when === "number") {
        const previous = search(r\`([A-Za-z]+)\\.?\\s+$\`, text.slice(0, match2.start()));
        if (!(stop && (numberNext || key === "no" && previous && _NUMBERED.has(previous.group(1).toLowerCase())))) {
          return match2.group(0);
        }
      } else if (!stop || when === "small" && isupper(token)) {
        return match2.group(0);
      } else if (["mar", "sun", "sat", "jan", "dec", "max", "min", "est", "no"].includes(key) && !isupper(token[0]) && !numberNext) {
        if (!(["max", "min", "est"].includes(key) && nextWord && islower(nextWord.group(1)[0])))
          return match2.group(0);
      }
      if (key === "est" && !numberNext)
        words = "estimated";
      const endsSentence = when !== "title" && (!strip(following) || capitalNext && _SENTENCE_STARTERS.has(nextWord.group(1).toLowerCase()));
      return \` \${words}\${endsSentence ? " ." : ""} \`;
    }
    rewrite(text) {
      text = _VULGAR.sub((match) => this._vulgar(match), text);
      text = this._area.sub((match) => this._square(match), text);
      text = text.replaceAll("²", " squared ").replaceAll("³", " cubed ");
      text = text.normalize("NFKC").replaceAll("⁄", "/").replaceAll("−", " minus ");
      if (!isascii(text)) {
        text = _ACCENTED.sub((m) => "{" + _ACCENT_DECIDES.get(m.group(1).toLowerCase()) + (m.group(2) ? " Z" : "") + "}", text);
        text = chars(text).map((char) => _plainLetter(char)).join("");
      }
      text = sub(r\`(?<=\\d)–(?=\\d)\`, "-", text);
      text = _DAY_RANGE.sub((match) => this._dayRange(match), text);
      for (const [old, fresh] of [
        ["‘", "'"],
        ["’", "'"],
        ["‚", "'"],
        ["‛", "'"],
        ["\`", "'"],
        ["´", "'"],
        ["“", '"'],
        ["”", '"'],
        ["„", '"'],
        ["‟", '"'],
        ["«", '"'],
        ["»", '"'],
        ["–", "—"],
        ["―", "—"],
        ["[", "("],
        ["]", ")"]
      ]) {
        text = text.replaceAll(old, fresh);
      }
      this.inline = [];
      text = sub(r\`([A-Za-z']+)?\\{([^{}]*)\\}\`, (match) => this._inline(match), text);
      text = text.replaceAll("{", "(").replaceAll("}", ")");
      text = _ADDRESS.sub((match) => this._address(match), text);
      text = text.replaceAll("→", " to ");
      text = _EMOJI.sub(" ", text);
      text = _EMOTICON.sub(" ", text);
      text = sub(r\`\\.{3,}\`, "…", text);
      text = sub(r\`(?<=\\d)\\s-\\s(?=\\d[\\d.,]*\\s?=)\`, " minus ", text);
      text = sub(r\`(?<![\\d.,/-])(\\d[\\d.,]*)-(?=\\d[\\d.,]*=)\`, r\`\\1 minus \`, text);
      text = sub(r\`-{2,}|\\s-\\s\`, "—", text);
      text = sub(r\`\\bw/o\\b\`, " without ", text, IGNORECASE);
      text = sub(r\`\\bw/(?=\\s|$)\`, " with ", text, IGNORECASE);
      text = sub(r\`\\bn/a\\b\`, " not applicable ", text, IGNORECASE);
      text = text.replaceAll("'n'", " 'n ");
      if (search(r\`[<>≥≤≠]|!=\`, text))
        text = Normalizer._markComparisons(text);
      if (search(r\`\\d\`, text))
        text = this._figures(text);
      return this._signs(text);
    }
    _figures(text) {
      text = _FORMULA_END.sub((match) => match.group(0).slice(0, -1) + _FORMULA_SIGN, text);
      text = _CONTINENTAL.sub((match) => Normalizer._continental(match), text);
      text = _COMMA_AFTER_SIGN.sub(r\`\\1.\\2\`, text);
      text = _COMMA_BEFORE_SIGN.sub(r\`\\1.\\2\`, text);
      text = _MONEY.sub((match) => this._money(match), text);
      text = _RANGE_BEFORE_SIGN.sub(r\`\\1 to \`, text);
      text = _MONEY_AFTER.sub((match) => this._money(match), text);
      text = sub(r\`(?<![\\w.])(\\d[\\d,]*(?:\\.\\d+)?)\\s?¢\`, (m) => \` \${numberWords(m.group(1))} \${m.group(1) === "1" ? "cent" : "cents"} \`, text);
      const clock = r\`\\d{1,2}:[0-5]\\d(?:\\s?[AaPp]\\.?[Mm]\\.?)?|\\b\\d{1,2}\\s?[AaPp]\\.?[Mm]\\.?\`;
      text = sub(r\`(\` + clock + r\`)\\s(\` + _ZONES + r\`)\\b\`, (m) => \`\${m.group(1)} \${_spelled(m.group(2))}\`, text);
      text = sub(r\`(?<![\\d.,:])(\\d{1,2})\\.([0-5]\\d)(?=\\s?[AaPp]\\.?[Mm]\\b)\`, r\`\\1:\\2\`, text);
      text = sub(r\`(?<![\\d.,:])(\\d{1,2})\\.(00|15|30|45)(\\s?(?:to|until|till|and|[-—])\\s?)(\\d{1,2})\\.(00|15|30|45)(?!\\d|\\.\\d)\`, (match) => this._dotTimes(match), text);
      text = sub(r\`(\` + clock + r\`)\\s?[-—]\\s?(?=\\d{1,2}(?::[0-5]\\d|\\s?[AaPp]\\.?[Mm]\\b))\`, r\`\\1 to \`, text);
      text = _RATIO.sub((match) => this._ratio(match), text);
      text = sub(r\`(?<![\\d:])(\\d{1,2}):([0-5]\\d)(?::([0-5]\\d))?\` + _HALF_DAY + r\`?(?![\\d:])\`, (match) => this._time(match), text);
      text = sub(r\`(?<![\\d.:,])(\\d{1,2})\` + _HALF_DAY + r\`(?![A-Za-z])\`, (m) => \` \${cardinal(int(m.group(1)))} \` + Normalizer._halfDay(m, m.group(2), m.group(3)), text);
      let seen = findall(r\`(?<![\\d/.])(\\d{1,2})/(\\d{1,2})(?:/(?:\\d{4}|\\d{2}))?(?![\\d/])\`, text).map(([a, b]) => [int(a), int(b)]);
      seen = seen.filter(([a, b]) => !(a === 24 && b === 7));
      this.dayFirst = seen.some(([a, b]) => a > 12 && 12 >= b) && !seen.some(([a, b]) => b > 12 && 12 >= a);
      this.dated = search(r\`(?<![\\d/])\\d{1,2}/\\d{1,2}/(?:\\d{4}|\\d{2})(?![\\d/])\`, text) !== null;
      text = sub(r\`(?<![\\d-])(\\d{4})-(\\d{1,2})-(\\d{1,2})(?![\\d-])\`, (m) => this._date(int(m.group(2)), int(m.group(3)), m.group(1)) || m.group(0), text);
      text = sub(r\`(?<![\\d/])(\\d{4})/(\\d{1,2})/(\\d{1,2})(?![\\d/])\`, (m) => this._date(int(m.group(2)), int(m.group(3)), m.group(1)) || m.group(0), text);
      text = sub(r\`(?<![\\d.])(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4})(?!\\d|\\.\\d)\`, (match) => this._dotDate(match), text);
      text = sub(r\`(?<![\\d/])(\\d{1,2})/(\\d{1,2})/(\\d{4}|\\d{2})(?![\\d/])\`, (match) => this._slashDate(match), text);
      text = sub(r\`\\b(\` + _MONTH_PATTERN + r\`)\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s?[-—]\\s?(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?![\\d:])\`, (match) => this._daysOfMonth(match), text);
      text = sub(r\`(?<![\\d.,/:-])(\\d{1,2})(?:st|nd|rd|th)?\\s?[-—]\\s?(\\d{1,2})(?:st|nd|rd|th)?\\s+(\` + _MONTH_PATTERN + r\`)\\b(?:,?\\s+(\\d{4}))?\`, (match) => this._daysOfMonth(match), text);
      text = sub(r\`\\b(\` + _MONTH_PATTERN + r\`)\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?(?![\\d:])\`, (m) => this._date(_MONTH_NUMBER.get(m.group(1).toLowerCase().slice(0, 3)), int(m.group(2)), m.group(3)) || m.group(0), text);
      text = sub(r\`(?<![\\d.,/:-])(\\d{1,2})(?:st|nd|rd|th)?\\s+(\` + _MONTH_PATTERN + r\`)\\b(\\.(?=\\s+[a-z\\d]))?(?:,?\\s+(\\d{4}))?\`, (match) => this._dayMonth(match), text);
      text = sub(r\`(?<![\\d-])(?:\\+?(1)[-.\\s])?\\(?(\\d{3})\\)?[-.\\s](\\d{3})[-.\\s](\\d{4})(?![\\d-])\`, (match) => this._phone(match), text);
      text = sub(r\`(?<![\\w.,-])(\\d{3})-(\\d{4})(?![\\w-])\`, (match) => this._phone(match), text);
      text = sub(r\`(?<![\\w.])([vV])?(\\d+(?:\\.\\d+){2,})(?:-(\\d+)(?![\\w-]|\\.\\d))?(?![\\w])\`, (m) => " " + (m.group(1) ? _spelled(m.group(1)) + " " : "") + m.group(2).split(".").map((part) => _versionPart(part)).join(" point ") + (m.group(3) ? " dash " + numberWords(m.group(3)) : "") + " ", text);
      text = sub(r\`(?<![\\w.])([vV])(\\d+)\\.(\\d{2,3})(?!\\d|\\.\\d|\\w)\`, (m) => \` \${_spelled(m.group(1))} \${cardinal(int(m.group(2)))} point \${_minor(m.group(3))} \`, text);
      text = sub(r\`\\b(\` + _VERSIONED + r\`)(\\.?\\s(?:(?:from|to)\\s)?)(\\d+)\\.(\\d{2,3})(?:(\\s(?:to|or|and)\\s)(\\d+)\\.(\\d{2,3}))?(?!\\d|\\.\\d|\\s?%|\\s(?:percent|million|billion)\\b)\`, (m) => \`\${m.group(1)}\${m.group(2)}\${cardinal(int(m.group(3)))} point \${_minor(m.group(4))}\` + (m.group(5) ? \`\${m.group(5)}\${cardinal(int(m.group(6)))} point \${_minor(m.group(7))}\` : "") + " ", text, IGNORECASE);
      text = _CODE.sub((match) => this._code(match), text);
      text = _SLASHED.sub((m) => " " + Normalizer._digitGroups(m.group(1).split("/")) + " ", text);
      text = _GROUPED.sub((match) => this._grouped(match), text);
      text = sub(r\`(?<![\\w.])-(?=\\d)\`, " minus ", text);
      text = sub(r\`(?:(?<=\\d)\\s?[xX×]|×)\\s?(?=\\d[\\d.,]*\\s?(?:\` + _LENGTHS + r\`)\\b)\`, " by ", text);
      text = sub(r\`(?<=\\d)\\s[xX×]\\s(?=\\d)\`, " times ", text);
      text = sub(r\`(?<![\\w/'])[A-Za-z0-9/]*[0-9/][A-Za-z0-9/]*(?![\\w/'])\`, (match) => this._chatForm(match), text);
      text = sub(r\`(?<![\\w.])'?(\\d{2}|\\d{4})'?s\\b\`, (m) => " " + _pluralOf(len(m.group(1)) === 4 ? year(int(m.group(1))) : cardinal(int(m.group(1)))) + " ", text);
      text = sub(r\`(?<![\\w.])(\\d+)(?:st|nd|rd|th)\\b\`, (m) => \` \${ordinal(int(m.group(1)))} \`, text);
      text = sub(r\`(?<![\\w.])(144|240|360|480|540|576|720|900|1080|1440|2160|4320)([pi])\\b\`, (m) => \` \${pairs(int(m.group(1)))} \${_spelled(m.group(2))} \`, text);
      text = sub(r\`(\\d[\\d,]*(?:\\.\\d+)?)\\s?%\`, (m) => \` \${numberWords(m.group(1))} percent \`, text);
      text = this._areaPlain.sub((match) => this._square(match), text);
      text = this._unit.sub((match) => this._measure(match), text);
      text = sub(r\`(?<![\\d/.,-])(\\d+) (\\d)/(2|3|4|5|6|8|10|16)(?![\\d/]|\\.\\d)\`, (match) => this._mixedFraction(match), text);
      text = sub(r\`(?<![\\d/.])(\\d+)/(\\d+)(?![\\d/]|\\.\\d)\`, (match) => this._fraction(match), text);
      text = sub(r\`(?<![\\w.,-])(\\d{4})[-–](\\d{4})(?![\\w.,-])\`, (m) => \` \${year(int(m.group(1)))} to \${year(int(m.group(2)))} \`, text);
      text = sub(r\`(?<![\\w.,-])(\\d+)[-–](\\d+)(?![\\w-]|[.,]\\d)\`, (m) => \` \${numberWords(m.group(1))} to \${numberWords(m.group(2))} \`, text);
      text = sub(r\`(?<![\\w.])(\\d+)x\\b\`, (m) => \` \${numberWords(m.group(1))} times \`, text);
      text = sub(r\`(?<=\\d)\\^(?=\\d)\`, " to the power of ", text);
      return text;
    }
    static _namedLetters(text) {
      if (!chars("=<>+*/^()≤≥≠≈×÷±").some((sign) => text.includes(sign)))
        return text;
      const plain = _withoutAngles(text);
      const places = new Set(_LETTER_PLACES.flatMap((pattern) => pattern.finditer(plain).map((match) => match.start("letter"))));
      if (!places.size)
        return text;
      let out = "", index = 0;
      for (const char of text) {
        out += places.has(index) ? \`\${_SPELL}\${char.toUpperCase()}\${_END}\` : char;
        index += char.length;
      }
      return out;
    }
    static _markComparisons(text) {
      const plain = _withoutAngles(text);
      const mark = (match) => {
        const before = plain.slice(0, match.start()), after = plain.slice(match.end());
        const value = _VALUE_BEFORE.search(before);
        if (plain[match.start("sign")] !== match.group("sign")[0] || value === null || !_VALUE_AFTER.match(after)) {
          return match.group(0);
        }
        let start = value.start();
        if (")]".includes(value.group(0))) {
          let depth = 0;
          while (start >= 0) {
            depth += (")]".includes(before[start]) ? 1 : 0) - ("([".includes(before[start]) ? 1 : 0);
            if (depth === 0)
              break;
            start -= 1;
          }
          while (start > 0 && (isalnum(charBefore(before, start)) || "_.".includes(before[start - 1]))) {
            start -= charBefore(before, start).length;
          }
        }
        const word = search(r\`[A-Za-z']+$\`, rstrip(before.slice(0, Math.max(start, 0))));
        if (word && !_CLAUSE_OPENERS.has(word.group(0).toLowerCase()))
          return match.group(0);
        return _IS + match.group(0);
      };
      return _COMPARED.sub(mark, text);
    }
    static _compared(match, words) {
      const marked = match.group(0).startsWith(_IS) || rstrip(match.string.slice(0, match.start()), " ").endsWith(_IS);
      return \` \${marked ? "is " : ""}\${words} \`;
    }
    _joinedComparisons(text) {
      const plain = _withoutAngles(text);
      const read = (match) => {
        const before = rstrip(text.slice(0, match.start()), _IS), after = text.slice(match.end());
        if (plain[match.start()] !== match.group(0))
          return match.group(0);
        if (!(_FIGURE_BEFORE.search(before) || _FIGURE_AFTER.match(after) || _LETTER_BEFORE.search(before) && _LETTER_AFTER.match(after))) {
          return match.group(0);
        }
        return Normalizer._compared(match, match.group(0) === "<" ? "less than" : "greater than");
      };
      return _JOINED_COMPARISON.sub(read, text);
    }
    _signs(text) {
      text = Normalizer._namedLetters(text);
      if (text.includes("<") || text.includes(">"))
        text = this._joinedComparisons(text);
      text = sub(r\`(?<![\\w-])(\` + _SIZES + r\`)-(\` + _SIZES + r\`)(?![\\w-])\`, (m) => \` \${_spelled(m.group(1))} to \${_spelled(m.group(2))} \`, text);
      text = sub(r\`#(?=\\d)\`, " number ", text);
      text = sub(r\`#(?=[A-Z]{1,4}-?\\d)\`, " number ", text);
      text = sub(r\`#(?=[A-Za-z])\`, " hashtag ", text);
      text = sub(r\`~(?=\\s?\\d)\`, " about ", text);
      text = sub(r\`(?<=[\\w\\s\` + _END + _IS + r\`])(>=|<=|!=)(?=[\\w\\s\` + _SPELL + r\`])\`, (m) => Normalizer._compared(m, _COMPARISONS.get(m.group(1))), text);
      text = sub(r\`(?<=\\d) Ti\\b\`, \` \${_spelled("TI")}\`, text);
      text = sub(r\`\\b([Rr])ef\\.\\s?[Nn]o\\.(?=\\s)\`, r\`\\1eference number\`, text);
      if (text.includes(".")) {
        text = sub(r\`(?<![\\w.])(?:[A-Z]\\.(?: [A-Z]\\.)+|[Ee]\\. g\\.|[Ii]\\. e\\.)\`, (m) => ["E. G.", "I. E."].includes(m.group(0)) ? \` \${_spelled(m.group(0)[0] + m.group(0)[3])} \` : m.group(0).replaceAll(" ", ""), text);
        text = this._dottedForm.sub((m) => this._dotted(m, text), text);
      }
      text = sub(r\`\\b([A-Za-z]{1,6})\\b(\\.?)(?![A-Za-z'’])\`, (m) => this._abbreviation(m, text), text);
      if (search(r\`\\d\`, text)) {
        text = _GLUED.sub((match) => this._glued(match), text);
        text = sub(r\`(?<![\\w.])\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?|(?<![\\w.])\\.\\d+\`, (m) => this._number(m, text), text);
      }
      text = sub(r\`(?<=[A-Za-z])/(?=[A-Za-z])\`, " ", text);
      text = sub(r\`(?<=\\d)\` + _IS + r\`?\\s?[<>]\\s?(?=\\d)|(?<=\\s)[<>](?=\\s)\`, (m) => Normalizer._compared(m, m.group(0).includes("<") ? "less than" : "greater than"), text);
      text = sub("[" + escape([..._SYMBOL_WORDS.keys()].join("")) + "]", (m) => "≥≤≠".includes(m.group(0)) ? Normalizer._compared(m, _SYMBOL_WORDS.get(m.group(0))) : \` \${_SYMBOL_WORDS.get(m.group(0))} \`, text);
      return text.replaceAll(_IS, "");
    }
    static _unstretched(word) {
      if (!search(r\`(.)\\1\\1\`, word))
        return [];
      const cut = (doubleInside, doubleFinal) => {
        const replace = (match) => {
          const final = match.end() === word.length;
          return match.group(1).repeat((final ? doubleFinal : doubleInside) ? 2 : 1);
        };
        return sub(r\`(.)\\1{2,}\`, replace, word);
      };
      const liked = Boolean(search(r\`([lfsz])\\1\\1+$\`, word)) || word.length > 0 && chars(word).every((c) => c === "m") || sub(r\`(.)\\1{2,}$\`, r\`\\1\`, word) === "to";
      const ordered = [cut(true, liked), cut(true, !liked), cut(false, liked), cut(false, !liked)];
      return [...new Set(ordered)];
    }
    static _chatWords(chat, raw) {
      if (chat === "-")
        return [];
      return fields(chat).map((part) => part.startsWith("*") ? Word2(part.slice(1).toLowerCase(), { raw, spell: true }) : Word2(part.toLowerCase(), { raw: part }));
    }
    static _reply(out, place) {
      const marks = [];
      for (const step of [-1, 1]) {
        let index = place + step;
        while (0 <= index && index < out.length && isPunct(out[index]) && \`"'()\`.includes(out[index].mark))
          index += step;
        if (!(0 <= index && index < out.length)) {
          marks.push("");
        } else if (!isPunct(out[index])) {
          return false;
        } else {
          marks.push(out[index].mark);
          const beyond = 0 <= index + step && index + step < out.length ? out[index + step] : null;
          if (out[index].mark === "," && beyond !== null && !isPunct(beyond) && len(beyond.text) === 1 && beyond.text !== "i") {
            return false;
          }
        }
      }
      return !(marks[0] === "," && marks[1] === ",");
    }
    _wordTokens(raw, allCaps, previous, following = true, fresh = false) {
      const lower = raw.toLowerCase();
      const chat = this.chat.get(lower);
      if (chat !== undefined && (len(raw) > 1 || islower(raw)) && !this.replies.has(lower)) {
        return Normalizer._chatWords(chat, raw);
      }
      if (_ROMAN.has(raw) && previous && isupper(previous[0])) {
        const number = _ROMAN.get(raw);
        const words = _CARDINAL_AFTER.has(previous.toLowerCase()) ? cardinal(number) : "the " + ordinal(number);
        return fields(words).map((word) => Word2(word, { raw }));
      }
      const letters = raw.replaceAll("'", "");
      const possessive = lower.endsWith("'s");
      const stem = possessive ? raw.slice(0, -2) : raw;
      if (len(stem) === 1 && isalpha(stem)) {
        const label = stem === "A" && previous && (!following || !fresh && _LABELLED.has(previous.toLowerCase()));
        if (["a", "A", "I", "i"].includes(stem) && !possessive && !label)
          return [Word2(stem.toLowerCase(), { raw })];
        return [Word2(lower, { raw, spell: true })];
      }
      if (len(stem) > 2 && "SsZz".includes(stem[0]) && new Set(lower).size === 1 && (allCaps || !isupper(stem))) {
        return [Word2(lower, { raw, phones: [[lower[0], 0]] })];
      }
      if (isupper(stem) && isalpha(stem) && 2 <= len(stem) && len(stem) <= 5 && (!allCaps || !this.isWord(stem.toLowerCase()))) {
        if (_INITIALISMS.has(stem) || !this.isWord(stem.toLowerCase()))
          return [Word2(lower, { raw, spell: true })];
      }
      if (!isalpha(letters))
        return [];
      const capitals = fullmatch(r\`[a-z]+(?:[A-Z][a-z]+)*[A-Z]{2,}(?:'s)?\`, raw) !== null;
      if (capitals || !this.isWord(lower)) {
        for (const candidate of capitals ? [] : Normalizer._unstretched(lower)) {
          if (this.isWord(candidate))
            return [Word2(candidate, { raw })];
        }
        const parts = findall(r\`[A-Z]?[a-z']+|[A-Z]+(?![a-z])\`, raw);
        if (parts.length > 1 && parts.join("") === raw) {
          const out = [];
          for (const part of parts) {
            const named = capitals && isupper(part) ? _INITIALISMS.has(part) : false;
            const spelled = len(part) === 1 || named || isupper(part) && !this.isWord(part.toLowerCase());
            if (capitals && out.length && out.at(-1).spell && (spelled || part === "'s")) {
              out[out.length - 1] = { ...out.at(-1), text: out.at(-1).text + part.toLowerCase(), raw: out.at(-1).raw + part };
            } else {
              out.push(Word2(part.toLowerCase(), { attach: Boolean(out.length), raw: part, spell: spelled }));
            }
          }
          return out;
        }
      }
      return [Word2(lower, { raw })];
    }
    tokens(text) {
      text = this.rewrite(text);
      const runs = findall(r\`[A-Za-z]{2,}\`, text);
      const allCaps = runs.length >= 3 && runs.filter((run) => isupper(run)).length >= 0.6 * runs.length;
      const out = [];
      const pattern = compile(_SPELL + r\`([A-Za-z ]+)\` + _END + r\`|\` + _INLINE + r\`(.)\` + _INLINE + r\`|('?[A-Za-z]+(?:'[A-Za-z]+)*)|(\\d+)|(-)|(\\S)\`);
      let attach = false;
      let previous = "";
      let fresh = true;
      const short = [];
      const replies = [];
      for (const match2 of pattern.finditer(text)) {
        let [spelled, inline, word, number, hyphen, other] = match2.groups();
        const before = match2.start() ? charBefore(text, match2.start()) : " ";
        if (hyphen) {
          attach = Boolean(out.length) && !isPunct(out.at(-1)) && !isspace(before) && match2.end() < text.length && isalnum(charAt(text, match2.end()));
          continue;
        }
        let added = [];
        if (spelled !== null) {
          added = [Word2(spelled.replaceAll(" ", "").toLowerCase(), { raw: spelled, spell: true })];
        } else if (inline !== null) {
          const [written, phones] = item(this.inline, ord(inline) - _INLINE_BASE);
          added = [Word2(written.toLowerCase(), { raw: written, phones })];
        } else if (word !== null) {
          if (word.startsWith("'") && !_LEADING_APOSTROPHE.has(word.toLowerCase())) {
            out.push(Punct("'"));
            word = word.slice(1);
          } else if (word.startsWith("'") && !this.isWord(word.toLowerCase())) {
            word = word.slice(1);
          }
          added = this._wordTokens(word, allCaps, previous, match(r\`\\s*[A-Za-z]\`, text.slice(match2.end())) !== null, fresh);
          previous = word;
          if (["Ss", "ss", "Zz", "zz"].includes(word) && added.length === 1 && (isspace(before) || \`"'(\`.includes(before)) && match(r\`[.!?…,;:—\\"')]*(?:\\s|$)\`, text.slice(match2.end()))) {
            short.push(out.length);
          }
          if (this.replies.has(word.toLowerCase()) && (len(word) > 1 || islower(word)) && added.length === 1 && (isspace(before) || \`"'\`.includes(before)) && match(r\`(?:[.?…,;—]*[\\"']?(?:\\s|$)|!+[\\"']?\\s*$)\`, text.slice(match2.end()))) {
            replies.push(out.length);
          }
        } else if (number !== null) {
          added = fields(numberWords(number)).map((part) => Word2(part, { raw: number }));
        } else if (PUNCTUATION.includes(other)) {
          if (!(other === "'" && isalnum(before) && match2.end() < text.length && isalnum(charAt(text, match2.end())))) {
            out.push(Punct(other));
          }
          if (".!?;…".includes(other))
            fresh = true;
          attach = false;
          continue;
        }
        if (added.length && attach)
          added[0] = { ...added[0], attach: true, hyphen: true };
        out.push(...added);
        attach = false;
        fresh = fresh && !added.length;
      }
      for (const place of short) {
        let first = place, last = place + 1;
        while (first && (!isPunct(out[first - 1]) || \`"'()\`.includes(out[first - 1].mark)))
          first -= 1;
        while (last < out.length && (!isPunct(out[last]) || \`"'()\`.includes(out[last].mark)))
          last += 1;
        if (out.slice(first, last).filter((token) => !isPunct(token)).every((token) => _SOUNDS.has(token.text) || token.phones !== null && new Set(token.text).size === 1)) {
          out[place] = { ...out[place], phones: [[out[place].text[0], 0]] };
        }
      }
      for (const place of [...replies].reverse()) {
        if (Normalizer._reply(out, place)) {
          const raw = out[place].raw;
          out.splice(place, 1, ...Normalizer._chatWords(this.chat.get(raw.toLowerCase()), raw));
        }
      }
      return out;
    }
  }

  // web/vendor/dizione/homographs.js
  var CLASSES = [
    ["TO", "to"],
    ["DET", "the a an this that these those every each no some any another such what which whose"],
    ["POSS", "my your his her its our their"],
    ["SUBJ", "i you he she it we they who"],
    ["OBJ", "me him us them"],
    ["MODAL", "will would shall should can could may might must 'll 'd won't can't cannot couldn't shouldn't wouldn't let's please"],
    ["DO", "do does did don't doesn't didn't"],
    ["BE", "am is are was were be been being isn't aren't wasn't weren't i'm you're we're they're he's she's it's that's there's"],
    ["HAVE", "have has had having haven't hasn't hadn't i've you've we've they've"],
    ["NEG", "not never"],
    ["PREP", "of in on at by for from with into onto over under about after before between through during without within " + "against among around across behind beside near upon toward towards as than like"],
    ["CONJ", "and or but nor so yet if because although though while when where unless until since whether"],
    ["ADV", "very too quite rather more most less least also just only even still always often sometimes usually again " + "now then here there soon already almost"]
  ];
  var TAG = new Map(CLASSES.flatMap(([name, words]) => words.split(" ").map((word) => [word, name])));
  var SENTENCE_END = new Set([".", "?", "!"]);
  var WINDOW = 6;
  var isAlpha = (text) => /^\\p{L}/u.test(text);
  var isDigit = (text) => /^[\\p{Nd}²³¹⁰⁴-⁹₀-₉①-⑨⑴-⑼⒈-⒐⓪⓵-⓽⓿❶-❾➀-➈➊-➒]/u.test(text);
  var isUpper = (text) => /^\\p{Uppercase}/u.test(text);
  var lower = (text) => text.toLowerCase();
  function tag(token) {
    if (token === "<s>" || token === "</s>")
      return token;
    if (!isAlpha(token))
      return isDigit(token) ? "NUM" : "PUNCT";
    const word = lower(token);
    if (TAG.has(word))
      return TAG.get(word);
    for (const [ending, name] of [["'s", "POS"], ["ly", "LY"], ["ing", "ING"], ["ed", "ED"]]) {
      if (word.endsWith(ending) && [...word].length > ending.length + 1)
        return name;
    }
    if (word.endsWith("s") && !word.endsWith("ss") && [...word].length > 3)
      return "S";
    return isUpper(token) ? "CAP" : "W";
  }
  function features(tokens, index) {
    const at = (offset) => {
      const position = index + offset;
      return position >= 0 && position < tokens.length ? tokens[position] : offset < 0 ? "<s>" : "</s>";
    };
    const p2 = at(-2), p1 = at(-1), n1 = at(1), n2 = at(2), tp2 = tag(p2), tp1 = tag(p1), tn1 = tag(n1), tn2 = tag(n2);
    const out = [
      "tp1=" + tp1,
      "tp2=" + tp2,
      "tn1=" + tn1,
      "tn2=" + tn2,
      "tp2p1=" + tp2 + "+" + tp1,
      "tp1n1=" + tp1 + "+" + tn1,
      "tn1n2=" + tn1 + "+" + tn2
    ];
    if (index === 0)
      out.push("first");
    else if (isUpper(tokens[index]))
      out.push("cap");
    out.push("p1=" + lower(p1), "p2=" + lower(p2), "n1=" + lower(n1), "n2=" + lower(n2));
    const target = lower(tokens[index]);
    const nearby = new Set(tokens.slice(Math.max(0, index - WINDOW), index + WINDOW + 1).filter(isAlpha).map(lower));
    nearby.delete(target);
    const byCodePoint = (a, b) => {
      const x = [...a], y = [...b];
      for (let i = 0;i < x.length && i < y.length; i++)
        if (x[i] !== y[i])
          return x[i].codePointAt(0) - y[i].codePointAt(0);
      return x.length - y.length;
    };
    out.push(...[...nearby].sort(byCodePoint).map((word) => "w=" + word));
    return out;
  }
  var shared = (names) => names.filter((name) => name[0] === "t" || name === "first" || name === "cap");
  function sentenceOf(tokens, index) {
    let start = index, end = index;
    while (start > 0 && !SENTENCE_END.has(tokens[start - 1]))
      start--;
    while (end < tokens.length && !SENTENCE_END.has(tokens[end]))
      end++;
    return [tokens.slice(start, end + 1), index - start];
  }
  var SKIP_FOR_BEFORE = new Set(["ADV", "NEG", "LY"]);
  var SKIP_FOR_AUX = new Set([...SKIP_FOR_BEFORE, "SUBJ", "OBJ", "DET", "POSS"]);
  function left(tokens, index, skip) {
    for (let position = index - 1;position > Math.max(index - 6, -1); position--) {
      const token = tokens[position];
      if (skip.has(tag(token)))
        continue;
      const word = lower(token);
      return word.endsWith("'ll") ? "will" : word.endsWith("'ve") ? "have" : word;
    }
    return "<s>";
  }
  function readRules(source = "homograph_rules.txt") {
    const rules = new Map;
    for (const [number, columns] of rows(source)) {
      if (columns.length !== 3)
        throw new ValueError(\`homograph_rules.txt line \${number}: expected word, sense, conditions\`);
      const conditions = columns[2].split(";").map((part) => {
        const text = part.trim(), cut = text.indexOf(":"), name = cut < 0 ? text : text.slice(0, cut);
        const words = (cut < 0 ? "" : text.slice(cut + 1)).trim().split(/\\s+/).filter(Boolean);
        if (!["aux", "before", "next", "near", "first", "joined"].includes(name) || name === "first" === words.length > 0) {
          throw new ValueError(\`homograph_rules.txt line \${number}: bad condition '\${text}'\`);
        }
        return [name, new Set(words)];
      });
      if (!rules.has(columns[0]))
        rules.set(columns[0], []);
      rules.get(columns[0]).push([columns[1], conditions]);
    }
    return rules;
  }
  function holds(condition, words, tokens, index, joined) {
    if (condition === "first")
      return index === 0;
    if (condition === "joined")
      return joined && index > 0 && words.has(lower(tokens[index - 1]));
    if (condition === "aux")
      return words.has(left(tokens, index, SKIP_FOR_AUX));
    if (condition === "before")
      return words.has(left(tokens, index, SKIP_FOR_BEFORE));
    if (condition === "next")
      return words.has(index + 1 < tokens.length ? lower(tokens[index + 1]) : "</s>");
    return tokens.slice(Math.max(0, index - WINDOW), index + WINDOW + 1).some((token) => words.has(lower(token)));
  }

  class Homographs {
    constructor(data, rules = null) {
      this.words = new Map(Object.entries(data.words));
      this.pooled = data.pooled;
      this.pluralBases = new Set(data.plural_bases || []);
      this.rules = rules === null ? readRules() : rules;
      for (const [word, wordRules] of this.rules) {
        const known = new Set(this.words.has(word) ? this.words.get(word).senses.map((sense) => sense.id) : []);
        for (const [sense] of wordRules) {
          if (!known.has(sense))
            throw new ValueError(\`homograph rule for '\${word}' names the unknown sense '\${sense}'\`);
        }
      }
    }
    covers(word) {
      return this.words.has(word) || word.endsWith("s") && this.pluralBases.has(word.slice(0, -1));
    }
    pronounce(word, tokens, index, joined = false) {
      if (this.words.has(word))
        return [this.choose(word, tokens, index, joined).phones, false];
      const entry = this.words.get(word.slice(0, -1)), adjective = entry.senses.find((sense) => sense.role === "n");
      if (adjective && adjective.id === "adj")
        return [entry.senses.find((sense) => sense.role === "v").phones, true];
      return [this.choose(word.slice(0, -1), tokens, index, joined).phones, true];
    }
    scores(word, tokens, index) {
      const entry = this.words.get(word), names = features(...sentenceOf(tokens, index)), model = entry.model;
      const weigh = (weights, list) => list.reduce((sum, name) => sum + (Object.hasOwn(weights, name) ? weights[name] : 0), 0);
      if (model.kind === "noun-verb") {
        let verb = this.pooled.bias + weigh(this.pooled.weights, shared(names));
        verb += model.bias + weigh(model.weights, names);
        return entry.senses.map((sense) => sense.role === "v" ? verb : -verb);
      }
      return model.bias.map((bias, i) => bias + weigh(model.weights[i], names));
    }
    choose(word, tokens, index, joined = false) {
      const entry = this.words.get(word), [sentence, position] = sentenceOf(tokens, index);
      for (const [sense, conditions] of this.rules.get(word) || []) {
        if (conditions.every(([name, words]) => holds(name, words, sentence, position, joined))) {
          return entry.senses.find((candidate) => candidate.id === sense);
        }
      }
      const scores = this.scores(word, tokens, index);
      return entry.senses[scores.indexOf(Math.max(...scores))];
    }
  }

  // web/vendor/dizione/engine.js
  var LEIGH = /(?<=[a-z]{2})leigh(?=s?$)/g;
  var VIRUS = ["viruses", "virus"];
  var letterNames = null;

  class Phonemizer {
    constructor({ lexicon, aligner, model = null, homographs = null }, overrides = null, joinPhrases = true) {
      this.lexicon = lexicon;
      this.aligner = aligner;
      this.model = model;
      this.homographs = homographs ? new Homographs(homographs) : null;
      this.functions = functionWords();
      this.phrases = joinPhrases ? phrases() : new Map;
      this.phraseLength = Math.max(1, ...[...this.phrases.keys()].map((key) => key.split(" ").length));
      this.exceptions = pronunciations("exceptions.txt");
      this.names = names("exceptions.txt");
      this.userNames = new Set;
      this.overrides = new Map;
      this.countNames();
      if (overrides)
        this.addOverrides(overrides);
      this.normalizer = new Normalizer((word) => this.isWord(word));
      this.cache = new Map;
    }
    countNames() {
      this.nameStarts = new Set([...this.names.keys()].map((key) => key.split(" ")[0]));
      this.nameLength = Math.max(1, ...[...this.names.keys()].map((key) => key.split(" ").length));
    }
    addOverrides(source) {
      for (const [word, entry] of pronunciations(source))
        this.overrides.set(word, entry);
      for (const [key, entry] of names(source)) {
        this.names.set(key, entry);
        this.userNames.add(key);
      }
      this.countNames();
      this.cache = new Map;
    }
    entry(word, [kind, value]) {
      return kind === "phones" ? value : convert(word, value, this.aligner.align(word, value));
    }
    known(word) {
      if (this.overrides.has(word))
        return this.entry(word, this.overrides.get(word));
      if (this.exceptions.has(word))
        return this.entry(word, this.exceptions.get(word));
      const text = this.lexicon.get(word);
      return text !== undefined && text !== null ? fromText(text) : null;
    }
    ordinary(word) {
      if (word.length < 3 || !["s", "es", "ed", "ing"].some((ending) => this.lexicon.has(word + ending)))
        return null;
      return this.known(word);
    }
    guess(word) {
      if (this.model === null)
        return this.spell(word);
      const spelling = this.model.spellable(word), symbols = this.model.predict(spelling), voiced = (symbol) => "012".includes(symbol.at(-1));
      symbols.forEach((symbol, k) => {
        if (symbol === "R" && ![k - 1, k + 1].some((j) => j >= 0 && j < symbols.length && voiced(symbols[j])))
          symbols[k] = "ER0";
      });
      if (!symbols.some(voiced))
        return this.spell(word);
      return promote(convert(spelling, symbols, this.aligner.align(spelling, symbols)));
    }
    spell(letters) {
      letterNames ||= new Map([...mapping("letters.txt")].map(([key, value]) => [key, fromText(value)]));
      const text = letters.toLowerCase(), possessive = text.endsWith("'s");
      const names = [...(possessive ? [...letters].slice(0, -2).join("") : letters).toLowerCase()].filter((c) => letterNames.has(c)).map((c) => letterNames.get(c));
      const out = names.flatMap((name, index) => name.map(([phone, stress]) => [phone, stress && index < names.length - 1 ? 2 : stress]));
      return possessive && out.length ? plural(out) : out;
    }
    isWord(word) {
      return this.lexicon.has(word) || this.functions.has(word) || this.exceptions.has(word) || this.overrides.has(word);
    }
    fromParts(word) {
      if (word.endsWith("'s") && word.length > 3) {
        const found = this.fromParts(word.slice(0, -2));
        return found && [plural(found[0]), found[1]];
      }
      LEIGH.lastIndex = 0;
      if (LEIGH.test(word))
        return this.word(word.replace(LEIGH, "ley"));
      for (const tail of VIRUS) {
        const second = word.endsWith(tail) && word.length - tail.length > 2 ? this.known(tail) : null;
        if (second !== null) {
          const [first, source] = this.word(word.slice(0, -tail.length));
          return [promote(settleStress(compound(first, second))), source === "model" ? "model" : "ending"];
        }
      }
      return null;
    }
    word(word) {
      if (this.cache.has(word))
        return this.cache.get(word);
      let phones = this.known(word), source = "dictionary";
      if (phones === null) {
        phones = derive(word, (w) => this.known(w), (w) => this.ordinary(w));
        source = "ending";
        if (phones !== null)
          phones = settleStress(phones);
      }
      if (phones === null) {
        const found = this.fromParts(word);
        if (found)
          [phones, source] = found;
      }
      if (phones === null && word.endsWith("'s") && word.length > 3)
        [phones, source] = [plural(this.guess(word.slice(0, -2))), "model"];
      if (phones === null)
        [phones, source] = [this.guess(word), "model"];
      this.cache.set(word, [phones, source]);
      return [phones, source];
    }
    units(words, places = null, written = null) {
      const units = [];
      for (let index = 0;index < words.length; index++) {
        const token = words[index];
        if (token.phones !== null) {
          units.push(new Unit(token.text, [...token.phones], "p", null, token.attach, "inline"));
          continue;
        }
        if (token.spell) {
          units.push(new Unit(token.text, this.spell(token.text), "p", null, token.attach, "letters"));
          continue;
        }
        let size = this.nameStarts.has(token.text) ? this.nameSize(words, index) : 0;
        if (size) {
          const key = words.slice(index, index + size).map((w) => w.text);
          this.names.get(key.join(" ")).forEach((entry, position) => {
            units.push(new Unit(key[position], this.entry(key[position], entry), "p", null, token.attach && position === 0, "name"));
          });
          index += size - 1;
          continue;
        }
        size = this.phraseSize(words, index);
        if (size) {
          const key = words.slice(index, index + size).map((w) => w.text), [kind, forms, final] = this.phrases.get(key.join(" "));
          if (forms.length === 1)
            units.push(new Unit(key.join(" "), forms[0], kind, final, token.attach, "phrase"));
          else
            forms.forEach((form, position) => units.push(new Unit(key[position], form, kind, null, token.attach && position === 0, "phrase")));
          index += size - 1;
          continue;
        }
        if (this.overrides.has(token.text)) {
          units.push(new Unit(token.text, this.known(token.text), "c", null, token.attach, "override"));
        } else if (this.homographs && written && written.length && this.homographs.covers(token.text) && !this.exceptions.has(token.text)) {
          const [text, ending] = this.homographs.pronounce(token.text, written, places[index], token.attach);
          units.push(new Unit(token.text, ending ? plural(fromText(text)) : fromText(text), "c", null, token.attach, "homograph"));
        } else if (this.functions.has(token.text)) {
          const [kind, form, final] = this.functions.get(token.text);
          units.push(new Unit(token.text, form, kind, final, token.attach, "function"));
        } else {
          const [phones, source] = this.word(token.text);
          units.push(new Unit(token.text, phones, "c", null, token.attach, source));
        }
      }
      return units;
    }
    nameSize(words, index) {
      for (let size = Math.min(this.nameLength, words.length - index);size > 1; size--) {
        const span = words.slice(index, index + size), key = span.map((w) => w.text).join(" ");
        if (this.names.has(key) && span.every((w) => w.phones === null && !w.spell) && !span.slice(1).some((w) => w.attach) && (this.userNames.has(key) || !span.some((w) => this.overrides.has(w.text))))
          return size;
      }
      return 0;
    }
    phraseSize(words, index) {
      for (let size = Math.min(this.phraseLength, words.length - index);size > 1; size--) {
        const span = words.slice(index, index + size);
        if (span.slice(1).every((w) => w.phones === null && !w.spell && !w.attach) && span[0].phones === null && !span[0].spell && this.phrases.has(span.map((w) => w.text).join(" ")) && !span.some((w) => this.overrides.has(w.text)))
          return size;
      }
      return 0;
    }
    analyse(text) {
      const stream = this.normalizer.tokens(text), isMark = (token) => ("mark" in token);
      const written = stream.map((token) => isMark(token) ? token.mark : token.raw || token.text || "x");
      const out = [];
      let words = [], places = [];
      const flush = () => {
        if (!words.length)
          return;
        const units = this.units(words, places, written);
        stressClause(units);
        joinClause(units);
        out.push(["clause", units]);
        words = [];
        places = [];
      };
      stream.forEach((token, place) => {
        if (isMark(token)) {
          flush();
          out.push(["punct", token.mark]);
        } else {
          words.push(token);
          places.push(place);
        }
      });
      flush();
      return out;
    }
    pieces(text) {
      return this.analyse(text).map(([kind, value]) => kind === "punct" ? [true, value] : [false, groups(value)]);
    }
    phonemize(text) {
      if (typeof text !== "string" || !text.trim())
        throw new ValueError("text must not be empty");
      return tokenize(this.pieces(text));
    }
  }

  // web/english-marks.mjs
  var TRAINED_MARKS = [",", ".", "?", "!", ";", ":"];
  var UNTRAINED_MARKS = ['"', "'", "(", ")", "—", "…"];
  var TRAINED = new Set(TRAINED_MARKS);
  var isMark = (token) => ("mark" in token);
  function trainedStream(tokens) {
    const kept = tokens.filter((token) => !isMark(token) || TRAINED.has(token.mark) || token.mark === "…");
    const out = [];
    kept.forEach((token, index) => {
      if (!isMark(token) || token.mark !== "…") {
        out.push(token);
        return;
      }
      const before = out.at(-1), after = kept[index + 1];
      if (!before || isMark(before) || after && isMark(after))
        return;
      out.push({ ...token, mark: "." });
    });
    return out;
  }
  function untrainedSymbols(symbols) {
    return symbols.filter((symbol) => UNTRAINED_MARKS.includes(symbol));
  }

  // web/english-hyphens.mjs
  function markHyphenUnits(units, words) {
    const marks = [];
    let cursor = 0;
    for (const unit of units) {
      const parts = typeof unit.word === "string" ? unit.word.split(" ") : [];
      if (!parts.length || parts.some((part, offset) => words[cursor + offset]?.text !== part))
        return false;
      marks.push(words[cursor].attach === true && words[cursor].hyphen === true);
      cursor += parts.length;
    }
    if (cursor !== words.length)
      return false;
    units.forEach((unit, index) => {
      if (marks[index])
        unit.hyphen = true;
    });
    return true;
  }
  function boundaryGroups(units) {
    const out = [];
    for (const unit of units) {
      if (unit.attach && !unit.hyphen && out.length)
        out[out.length - 1] = [...out.at(-1), ...unit.phones];
      else
        out.push([...unit.phones]);
    }
    return out.filter((group) => group.length);
  }

  // web/vendor/dizione/vm-entry.js
  var engine;
  var vocabulary;
  var symbolIds;
  globalThis.initializeEnglish = (metadataText) => {
    const metadata = JSON.parse(metadataText);
    vocabulary = metadata.symbols;
    if (!Array.isArray(vocabulary) || vocabulary.length !== 88 || SYMBOLS.some((s, i) => vocabulary[i] !== s)) {
      throw new Error("ENGLISH_VOCABULARY_ABI: expected shared 88-symbol inventory");
    }
    symbolIds = new Map(vocabulary.map((s, i) => [s, i]));
    Object.assign(DATA, metadata.english.tables);
    const lookup = (word) => JSON.parse(__lookup(word));
    engine = new Phonemizer({
      lexicon: { get: lookup, has: (word) => lookup(word) !== null },
      model: {
        spellable: (word) => __spellable(word),
        predict: (word) => JSON.parse(__predict(word))
      },
      aligner: { align: (word, phones) => JSON.parse(__align(word, JSON.stringify(phones))) },
      homographs: metadata.english.homographs
    });
  };
  function analyse(text, hyphenBoundaries) {
    const stream = trainedStream(engine.normalizer.tokens(text)), isMark = (token) => ("mark" in token);
    const written = stream.map((token) => isMark(token) ? token.mark : token.raw || token.text || "x");
    const out = [];
    let words = [], places = [];
    const flush = () => {
      if (!words.length)
        return;
      const units = engine.units(words, places, written);
      if (hyphenBoundaries)
        markHyphenUnits(units, words);
      stressClause(units);
      joinClause(units);
      out.push(["clause", units]);
      words = [];
      places = [];
    };
    stream.forEach((token, place) => {
      if (isMark(token)) {
        flush();
        out.push(["punct", token.mark]);
      } else {
        words.push(token);
        places.push(place);
      }
    });
    flush();
    return out;
  }
  globalThis.phonemizeEnglish = (text, options = {}) => {
    if (typeof text !== "string" || !text.trim())
      throw new ValueError("text must not be empty");
    if (text.length > 2000)
      throw new ValueError("ENGLISH_TEXT_BOUND: maximum 2000 characters");
    if (engine.cache.size > 2048)
      engine.cache.clear();
    const hyphenBoundaries = options.hyphenBoundaries === true;
    const analysis = analyse(text, hyphenBoundaries);
    const pieces = analysis.map(([kind, value]) => kind === "punct" ? [true, value] : [false, hyphenBoundaries ? boundaryGroups(value) : groups(value)]);
    const out = tokenize(pieces);
    if (out.symbols.length > 512)
      throw new ValueError("ENGLISH_TOKEN_BOUND: maximum 512 tokens");
    if (out.unknown.length)
      throw new ValueError("ENGLISH_UNKNOWN_PHONE: " + out.unknown.join(" "));
    const untrained = untrainedSymbols(out.symbols);
    if (untrained.length)
      throw new ValueError("ENGLISH_UNTRAINED_SYMBOL: " + untrained.join(" "));
    const details = analysis.flatMap(([kind, units]) => kind === "punct" ? [] : units.map((unit) => ({
      text: unit.word,
      lang: "en",
      phones: unit.phones.map(([phone]) => phone),
      source: unit.source
    })));
    return JSON.stringify({
      vocabulary: "phony-shared-v1",
      symbols: out.symbols,
      stress: out.stress,
      ids: out.symbols.map((symbol) => symbolIds.get(symbol)),
      details
    });
  };
})();
`;async function Ht({phonyModule:e,metadataText:t,weightsBytes:s,englishDictionaryBytes:n,quickjsWasmBytes:a}){let l=gn(bn,{wasmBinary:a}),d=(await wn(l)).newRuntime();d.setMemoryLimit(67108864),d.setMaxStackSize(1048576);let f=Date.now()+1e4;d.setInterruptHandler(()=>Date.now()>f);let S=d.newContext(),b,p=!1;function g(){if(p)return;p=!0,S.dispose(),d.dispose(),b?.free()}function T(x){let y=S.evalCode(x,"dizione-quickjs.js");if(y.error){let k=S.dump(y.error);throw y.error.dispose(),Error(`English frontend: ${k.message||k}`,{cause:k})}let L=S.getString(y.value);return y.value.dispose(),L}function R(x,y){let L=S.newFunction(x,(...k)=>{if(Date.now()>f)throw Error("ENGLISH_DEADLINE");return S.newString(y(...k.map((U)=>S.getString(U))))});S.setProp(S.global,x,L),L.dispose()}try{b=new e.EnglishBackend(t,n,s),R("__lookup",(x)=>b.lookup(x)),R("__spellable",(x)=>b.spellable(x)),R("__predict",(x)=>b.predict(x)),R("__align",(x,y)=>b.align(x,y)),T(xn),T(`initializeEnglish(${JSON.stringify(t)}); "ready"`)}catch(x){throw g(),x}return{phonemize(x,{hyphenBoundaries:y=!1}={}){if(p)throw Error("English frontend is disposed");f=Date.now()+1e4;let L=JSON.stringify({hyphenBoundaries:y===!0});return JSON.parse(T(`phonemizeEnglish(${JSON.stringify(x)}, ${L})`))},dispose:g}}export{Ht as createEnglish};
