import{t as e}from"./rolldown-runtime.Bi-D_2cA.mjs";import{F as t,L as n,R as r,T as i,b as a,d as o,m as s,o as c,s as l,z as u}from"./react.BgZEIVeh.mjs";import{T as d}from"./motion.DiVQaQLM.mjs";import{O as f,Ot as p,T as ee,W as m,f as h,kt as g,o as _,r as v,t as te,v as ne}from"./framer.DCBVKWpi.mjs";var y;function b(){return(b=e((()=>{m(),y=f({title:`Liquid Gradient`,resolutionScale:`consistent`,mouse:`disabledByDefault`,buffers:[{name:`push`,resolutionScale:.5,format:`rgba16f`,fragment:`
void main() {
    float aspect = u_resolution.x / u_resolution.y;
    vec2 aspectFix = vec2(aspect, 1.0);

    vec2 texel = 1.0 / u_resolution;

    // --- Read own previous frame + neighbours ---
    vec4 prev = texture(u_push_buffer, v_uv);
    vec2 c  = prev.xy;
    vec2 nl = texture(u_push_buffer, v_uv - vec2(texel.x, 0.0)).xy;
    vec2 nr = texture(u_push_buffer, v_uv + vec2(texel.x, 0.0)).xy;
    vec2 nd = texture(u_push_buffer, v_uv - vec2(0.0, texel.y)).xy;
    vec2 nu = texture(u_push_buffer, v_uv + vec2(0.0, texel.y)).xy;

    vec2 blurred = (nl + nr + nd + nu) * 0.25;
    vec2 field = mix(c, blurred, 0.12);

    float r = clamp(u_deltaTime * 60.0, 0.0, 3.0);
    float decay = pow(mix(0.86, 0.985, clamp(u_mousePersist, 0.0, 1.0)), r);
    field *= decay;

    // --- Smooth the cursor velocity (EMA) ---
    // Raw .zw arrives in uneven per-frame pulses at low speeds; the EMA
    // spreads each pulse over a few frames so the deposit reads as a
    // continuous stream. ~0.25 blend per 60fps frame, frame-rate independent.
    vec2 rawVel = u_mousePosition.zw * aspectFix * u_mouseHover;
    float smoothK = 1.0 - pow(0.75, r); //or smoothK = 1. for original no smooth feeling
    vec2 mouseVel = mix(prev.zw, rawVel, smoothK);

    float speed    = length(mouseVel);
    float brush    = max(u_mouseRadius * 0.1, 0.001);

    float speedPerSec = speed / max(u_deltaTime, 1e-4);
    float moving      = 1.0 - exp(-speedPerSec * 0.5);

    vec2 dir       = speed > 1e-5 ? mouseVel / speed : vec2(1.0, 0.0);
    vec2 ortho     = vec2(-dir.y, dir.x);

    vec2 toMouse   = (v_uv - u_mousePosition.xy) * aspectFix;
    //toMouse       += dir * brush * 0.2 * moving;

    float along    = dot(toMouse, dir);
    float across   = dot(toMouse, ortho);
    float ra       = brush * (1.0 + u_mouseStretch * moving);
    float rb       = brush;
    float d2       = (along * along) / (ra * ra) + (across * across) / (rb * rb);
    float falloff  = exp(-d2);

    field += mouseVel * falloff * (u_mousePush * 0.1) * u_mouseHover;

    field = clamp(field, -1.0, 1.0);

    fragColor = vec4(field, mouseVel);
}
`}],fragment:`
// === CONSTANTS ===
const float GOLDEN_ANGLE = 2.3999632;
const float TAU = 6.28318530;

// === PCG hash - https://www.jcgt.org/published/0009/03/02/
uvec3 hash3(uvec3 v) {
    v = v * 1664525u + 1013904223u;
    v.x += v.y * v.z;
    v.y += v.z * v.x;
    v.z += v.x * v.y;
    v ^= v >> 16u;
    v.x += v.y * v.z;
    v.y += v.z * v.x;
    v.z += v.x * v.y;
    return v;
}

// Seed
vec3 seedRandom(float seedVal) {
    uvec3 s = uvec3(
        floatBitsToUint(seedVal),
        floatBitsToUint(seedVal * 1.5 + 7.31),
        floatBitsToUint(seedVal * 2.7 + 13.37)
    );
    s = hash3(s);
    return vec3(s) / float(0xFFFFFFFFu);
}

// === COLOR SPACE UTILITIES ===
vec3 toLinear(vec3 c) {
    return pow(c, vec3(2.2));
}

vec3 toSrgb(vec3 c) {
    return pow(clamp(c, 0.0, 1.0), vec3(0.4545));
}

vec3 linearToOklab(vec3 c) {
    float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
    float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
    float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
    
    l = pow(max(l, 0.0), 1.0/3.0);
    m = pow(max(m, 0.0), 1.0/3.0);
    s = pow(max(s, 0.0), 1.0/3.0);
    
    return vec3(
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    );
}

vec3 oklabToLinear(vec3 c) {
    float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
    float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
    float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
    
    l = l * l * l;
    m = m * m * m;
    s = s * s * s;
    
    return vec3(
        +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    );
}

vec3 oklabToLch(vec3 lab) {
    return vec3(lab.x, length(lab.yz), atan(lab.z, lab.y));
}

vec3 lchToOklab(vec3 lch) {
    return vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z));
}

vec3 mixLch(vec3 lab0, vec3 lab1, float t) {
    vec3 lch0 = oklabToLch(lab0);
    vec3 lch1 = oklabToLch(lab1);
    
    if (lch0.y < 0.05) lch0.z = lch1.z;
    if (lch1.y < 0.05) lch1.z = lch0.z;
    
    float dh = lch1.z - lch0.z;
    if (dh > 3.14159265) dh -= 6.28318530;
    if (dh < -3.14159265) dh += 6.28318530;
    
    return lchToOklab(vec3(
        mix(lch0.x, lch1.x, t),
        mix(lch0.y, lch1.y, t),
        lch0.z + dh * t
    ));
}

// === PALETTE SAMPLING ===
vec3 getColor(int idx) {
    if (u_colors_length < 1) return vec3(0.0);
    int safeIdx = clamp(idx, 0, u_colors_length - 1);
    return u_colors[safeIdx].rgb;
}

vec3 paletteN(float t, int count) {
    if (count < 1) return vec3(0.0);
    if (count < 2) return toLinear(getColor(0));
    
    float segmentSize = 1.0 / float(count - 1);
    t = clamp(t, 0.0, 1.0);
    int idx = min(int(floor(t / segmentSize)), count - 2);
    float localT = clamp((t - float(idx) * segmentSize) / segmentSize, 0.0, 1.0);
    
    vec3 lab0 = linearToOklab(toLinear(getColor(idx)));
    vec3 lab1 = linearToOklab(toLinear(getColor(idx + 1)));
    
    return oklabToLinear(mixLch(lab0, lab1, localT));
}

// === DITHER ===
float IGN(vec2 uv) {
    return fract(52.9829189 * fract(dot(uv, vec2(0.06711056, 0.00583715))));
}

float quickNoise(vec2 I) {
    return fract(sin(dot(I, vec2(12.9898, 78.233))) * 43758.5453);
}

// Dither Mode: 0=Off, 1=IGN, 2=quickNoise
float getDither(vec2 I, float mode) {
    if (mode < 0.5) return 0.5;          // 0: Off
    if (mode < 1.5) return IGN(I);       // 1: Smooth
    return quickNoise(I);                // 2: Grain
}

// === POST-PROCESS ===
vec3 softGamutMap(vec3 linearRgb) {
    float maxC = max(linearRgb.r, max(linearRgb.g, linearRgb.b));
    float minC = min(linearRgb.r, min(linearRgb.g, linearRgb.b));
    
    if (minC >= 0.0 && maxC <= 1.0) return linearRgb;
    
    vec3 lab = linearToOklab(max(linearRgb, 0.0));
    float L = clamp(lab.x, 0.0, 1.0);
    float C = length(lab.yz);
    float h = atan(lab.z, lab.y);
    
    float maxChroma = 0.4 * (1.0 - pow(abs(2.0 * L - 1.0), 2.0));
    
    if (C > maxChroma * 0.7) {
        float knee = maxChroma * 0.7;
        C = knee + (maxChroma - knee) * tanh(min((C - knee) / (maxChroma - knee + 0.001), 10.0));
    }
    
    return clamp(oklabToLinear(vec3(L, C * cos(h), C * sin(h))), 0.0, 1.0);
}

vec3 applyContrastSaturation(vec3 linearRgb, float contrast, float saturation) {
    vec3 lab = linearToOklab(linearRgb);
    float C = length(lab.yz);
    float h = atan(lab.z, lab.y);
    
    lab.x = clamp((lab.x - 0.5) * contrast + 0.5, 0.0, 1.0);
    C *= saturation;
    lab.y = C * cos(h);
    lab.z = C * sin(h);
    
    return oklabToLinear(lab);
}

// === MAIN ===
void main() {
    vec2 fragCoord = v_uv * u_resolution;
    vec2 r = u_resolution;
    vec2 p = (fragCoord * 2.0 - r) / r.y;
    
    int colorCount = u_colors_length;
    
    // Early out: no colors -> black
    if (colorCount < 1) {
        fragColor = vec4(0.0, 0.0, 0.0, 1.0);
        return;
    }

    float t = u_time * 0.3;
    
    // Map time onto a circle so animation seamlessly wraps.
    float looping = step(0.5, u_loop);
    float phase = TAU * u_time / max(u_loop, 0.01);
    float radius = u_loop * u_speed * 0.3 / TAU;
    float tA = sin(phase) * radius;
    float tB = (1.0 - cos(phase)) * radius;
    
    // Seed-based offsets
    vec3 seedOffset = seedRandom(u_seed);
    vec3 seedOffset2 = seedRandom(u_seed + 100.0);
    
    // Golden angle rotation
    float seedAngle = u_seed * GOLDEN_ANGLE;
    vec2 seedPhase = (seedOffset2.xy - 0.5) * TAU;
    
    // Seed-based rotation
    float cs = cos(seedAngle);
    float sn = sin(seedAngle);
    mat2 rot = mat2(cs, -sn, sn, cs);
    p = rot * p;

    // === MOUSE PUSH ===
    // Displace the domain by the accumulated push field so the pattern
    // drags in the direction the cursor moved, then relaxes as it decays.
    vec2 pushField = texture(u_push_buffer, v_uv).xy;
    p -= rot * pushField * 2.0;
    
    // Get dither value
    float dither = getDither(floor(fragCoord / u_pixelRatio), u_ditherMode);
    
    // === TURBULENCE ===
    float totalVal = 0.0;
    float totalWeight = 0.0;
    int turbIter = int(u_turbIter);
    
    float freq = 1.0 / max(u_turbFreq, 0.01);
    
    for (float i = 0.0; i < 4.0; i++) {
        float eph = i / 4.0;
       
        vec2 q = p * u_scale;
        float sq = eph * eph;
        
        if (u_jellify > 0.5) {
            q.yx *= mix(1.0, 0.5, 1.0 - exp(-sq));
        }
        
        float a = seedPhase.x;
        float d = seedPhase.y;
        
        for (int j = 2; j < 13; j++) {
            if (j >= turbIter) break;
            float fj = float(j);
            // When looping, use circular time. Otherwise original t.
            float t1 = mix(t * u_speed, tA, looping);
            float t2 = mix(t * u_speed, tB, looping);
            q += u_turbAmp * sin(q.yx / freq * fj + t1 + vec2(a, d) + seedOffset.xy * fj) / fj;
            a += cos(fj + d * 1.2 + q.x * 2.0 - t1 + seedOffset2.z + t2 * 0.3 * looping);
            d += sin(fj * q.y + a + seedOffset.z + t1 + seedOffset2.y + t2 * 0.3 * looping);
        }
        
        float v = 0.5 + 0.5 * sin(length(q.yx + vec2(a, d) * 0.2) * u_waveFreq + i * i + seedOffset.x);
        float weight = smoothstep(0.0, 0.5, eph) * smoothstep(1.0, 0.5, eph);
        totalVal += v * weight;
        totalWeight += weight;
    }
    
    float val = totalVal / totalWeight;
    val = clamp((val - 0.3) / 0.4, 0.0, 1.0);
    val = pow(val, exp(-u_distBias));
    val = clamp(val + (dither - 0.5) * u_dither, 0.0, 1.0);
    
    vec3 col = paletteN(val, colorCount);
    col *= u_exposure;
    col = applyContrastSaturation(col, u_contrast, u_saturation);
    col = softGamutMap(col);
    col = toSrgb(col);
    
    fragColor = vec4(col, 1.0);
}
`,propertyControls:{colors:{type:_.Array,title:`Colors`,control:{type:_.Color},maxCount:8,defaultValue:[`#00001A`,`#2962FF`,`#40BCFF`,`#FFB8B5`,`#FFC14F`]},seed:{type:_.Number,title:`Seed`,defaultValue:648,min:0,max:1e3,step:1},speed:{type:_.Number,title:`Speed`,defaultValue:.3,min:0,max:2,step:.01},loop:{type:_.Number,title:`Loop`,defaultValue:0,min:0,max:60,step:.5,hiddenWhenUnset:!0,displayStepper:!0},scale:{type:_.Number,title:`Scale`,defaultValue:.42,min:.1,max:2,step:.01},turbAmp:{type:_.Number,title:`Amplitude`,defaultValue:.6,min:0,max:1,step:.01},turbFreq:{type:_.Number,title:`Frequency`,defaultValue:.1,min:.1,max:2,step:.01},turbIter:{type:_.Number,title:`Definition`,defaultValue:7,min:3,max:10,step:1,displayStepper:!0},waveFreq:{type:_.Number,title:`Bands`,defaultValue:3.8,min:.1,max:5,step:.1},distBias:{type:_.Number,title:`Bias`,defaultValue:0,min:-1,max:1,step:.1,hiddenWhenUnset:!0},jellify:{type:_.Boolean,title:`Jellify`,defaultValue:!1,hiddenWhenUnset:!0},mousePush:{type:_.Number,title:`Push`,defaultValue:.5,min:.1,max:1,step:.1,section:`Mouse`},mouseRadius:{type:_.Number,title:`Radius`,defaultValue:1,min:.1,max:1,step:.1,section:`Mouse`},mouseStretch:{type:_.Number,title:`Stretch`,defaultValue:0,min:0,max:1,step:.1,section:`Mouse`},mousePersist:{type:_.Number,title:`Persistence`,defaultValue:.8,min:0,max:1,step:.01,section:`Mouse`},ditherMode:{type:_.Enum,title:`Noise`,options:[0,1,2],optionTitles:[`Off`,`Smooth`,`Grain`],defaultValue:0},dither:{type:_.Number,title:`Amount`,defaultValue:.05,min:0,max:.2,step:.01,hidden:e=>e.ditherMode===0},exposure:{type:_.Number,title:`Exposure`,defaultValue:1.1,min:.5,max:2,step:.1,section:`Filters`,displayStepper:!0,hiddenWhenUnset:!0},contrast:{type:_.Number,title:`Contrast`,defaultValue:1.1,min:.5,max:2,step:.1,section:`Filters`,displayStepper:!0,hiddenWhenUnset:!0},saturation:{type:_.Number,title:`Saturation`,defaultValue:1,min:0,max:2,step:.1,section:`Filters`,displayStepper:!0,hiddenWhenUnset:!0}}})})))()}function re(){return u.matchMedia(`(max-width: 767px)`).matches||/iPhone|iPod|Android.+Mobile|Windows Phone|webOS|BlackBerry/i.test(r.userAgent)}function ie(e,t){let n=e.scrollHeight-e.clientHeight;return t>0&&e.scrollTop<n-1||t<0&&e.scrollTop>1}function ae(e,t){for(let n of e){if(!(n instanceof HTMLElement))continue;if(n===document.documentElement||n===document.body)break;if(n.scrollHeight-n.clientHeight<1)continue;let e=getComputedStyle(n);if(/^(auto|scroll|overlay)$/.test(e.overflowY)&&(ie(n,t)||/^(contain|none)$/.test(e.overscrollBehaviorY)))return n}return null}function oe(){let e=u.innerWidth,t=u.innerHeight,n=t*.1,r=[t*.12,t*.2,t*.3];for(let e=1;e<=n+12;e+=12)r.push(e);let i=/* @__PURE__ */ new Set,a=0;for(let o of r)for(let r of[.25,.5,.75])for(let s of document.elementsFromPoint(e*r,o))for(let r=s;r&&!(r===document.body||i.has(r));r=r.parentElement){i.add(r);let o=getComputedStyle(r);if(o.position!==`fixed`&&o.position!==`sticky`||o.visibility===`hidden`||o.opacity===`0`)continue;let s=r.getBoundingClientRect();if(s.height<=0||s.height>=t*.4)continue;let c=s.left<=e/2&&s.right>=e/2&&s.width>=120;if(s.width<e*.4&&!c)continue;let l=s.top;if(o.position===`sticky`){let e=Number.parseFloat(o.top),n=r.parentElement;for(;n&&getComputedStyle(n).display===`contents`;)n=n.parentElement;if(Number.isNaN(e)||!n)continue;let i=n.getBoundingClientRect();if(i.top+u.scrollY>t||i.height-s.height<t)continue;l=e}l>n||l+s.height<=0||(a=Math.max(a,l+s.height))}return Math.round(a)}function x(e){let{enabled:t=!0,intensity:n=50}=e,r=g.current()===g.canvas;return a(()=>{if(!t||r||u===void 0||(u.__framerUniversitySmoothScroll?.release(),re()))return;let e=u.matchMedia(`(prefers-reduced-motion: reduce)`),i=document.documentElement.style,a=i.scrollPaddingTop,o=!a&&(Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)>0,s=u.scrollY,c=s,l=s,d=0,f=0,p=!1,ee=-1/0,m=0,h=0,g=!1,_=null,v=S(n,0,100)/100,te=v<=.5?.22-v/.5*.12:.1-.07*((v-.5)/.5),ne=e=>{let t=Math.sign(e-l);if(!t)return;let n=d;u.scrollTo({top:e+d,behavior:`instant`});let r=u.scrollY;for(let n=0;n<3&&(r-l)*t<0;n++)d=S(d+t,-3,3),u.scrollTo({top:e+d,behavior:`instant`}),r=u.scrollY;(r-l)*t<0&&(d=n),l=r},y=()=>{s=c=l=u.scrollY},b=/* @__PURE__ */ new Set,x=e=>{let t=requestAnimationFrame(n=>{b.delete(t),e(n)});return b.add(t),t},C=!1,w=e=>{e.target===document&&(m&&e.isTrusted?(e.stopImmediatePropagation(),C=!0):C=!1)},T=()=>{C&&x(()=>{C&&!m&&(C=!1,document.dispatchEvent(new Event(`scrollend`,{bubbles:!0})))})},E=()=>{m&&cancelAnimationFrame(m),m=0,h=0,f=0,p=!1,y(),T()},D=()=>{if(document.querySelector(`style[data-frameruni-stop-scroll]`))return!0;let e=getComputedStyle(document.documentElement).overflowY,t=getComputedStyle(document.body).overflowY;return e===`hidden`||e===`clip`||t===`hidden`||t===`clip`},O=()=>{let e=D();e&&!g&&E(),!e&&g&&y(),g=e},k=()=>{m=requestAnimationFrame(A)},A=t=>{if(g||e.matches){E();return}let n=h?(t-h)/1e3:1/60,r=Number.isFinite(n)?Math.max(0,n):0;h=Math.max(h,t),j(r)?k():(m=0,h=0,T())},j=e=>{let t=1-Math.exp(-te*60*e);return s+=(c-s)*t,Math.abs(c-s)<.35&&(s=c),ne(s),s!==c||(f=c-l,s=c=l,!1)},M=0,N=()=>{if(!M){let e=document.documentElement,t=u.visualViewport,n=t?Math.min(t.width*t.scale/e.clientWidth,t.height*t.scale/e.clientHeight):1;M=Number.isFinite(n)&&n>0&&Math.abs(n-1)>.02?n:1}return M},P=-1,F=()=>(P<0&&(P=Math.max(0,document.documentElement.scrollHeight-u.innerHeight)),P),se=e=>{m&&cancelAnimationFrame(m),m=0,h=0,f=0,l=u.scrollY,ne(e),s=c=l,T()},ce=t=>{e.matches?se(t):(f=0,p=!1,s=l=u.scrollY,c=t,h=0,s!==c&&(m||k()))},I=()=>{if(a||o)return;let e=oe();i.scrollPaddingTop=e?`${e}px`:a},le=()=>{if(g||!u.location.hash)return;let e=u.location.hash.slice(1);try{e=decodeURIComponent(e)}catch{return}let t=document.getElementById(e);if(!t)return;I();let n=Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0,r=Number.parseFloat(getComputedStyle(t).scrollMarginTop)||0;n<1||Math.abs(t.getBoundingClientRect().top-r)>2||se(ue(t))},ue=e=>{let t=Math.max(0,document.documentElement.scrollHeight-u.innerHeight);if(typeof e==`number`)return S(e,0,t);let n=e instanceof HTMLElement?e:e===`#`||e===`#top`?null:document.getElementById(e.replace(/^#/,``));if(!n)return 0;let r=getComputedStyle(n),i=getComputedStyle(document.documentElement),a=Number.parseFloat(r.scrollMarginTop)||0,o=Number.parseFloat(i.scrollPaddingTop)||0;return S(n.getBoundingClientRect().top+u.scrollY-a-o,0,t)},de=t=>{if(g||e.matches||t.ctrlKey)return;let n=t.composedPath(),r=_&&t.timeStamp-_.time<150&&(!_.node||n.includes(_.node));r||(M=0);let i=t.deltaMode===WheelEvent.DOM_DELTA_LINE?16*N():t.deltaMode===WheelEvent.DOM_DELTA_PAGE?u.innerHeight:N(),a=t.deltaY*i;if(!a)return;let o=r?_.node:ae(n,a);if(_={node:o,time:t.timeStamp},o){t.cancelable&&!ie(o,a)&&t.preventDefault();return}if(!t.cancelable){m&&(cancelAnimationFrame(m),m=0,h=0,f+=c-s),p=!0,ee=t.timeStamp,T();return}t.preventDefault(),p&&(p=!1,y());let d=r&&Math.sign(f)===Math.sign(a)?f:0;f=0,(!r||c+d+a>F())&&(P=-1);let v=S(c+d+a,0,F());v!==c&&(c=v,!m&&(s=l=u.scrollY,k(),h=performance.now(),j(1/60)||(cancelAnimationFrame(m),m=0,h=0,T())))},fe=()=>{let e=u.scrollY,t=e-l;m&&Math.abs(t)<1||(m&&performance.now()-ee<250&&Math.sign(t)===Math.sign(c-s)?(s+=t,c+=t,l=e):(m&&cancelAnimationFrame(m),m=0,h=0,!p&&Math.abs(t)>=1&&(f=0),s=c=l=e,T()))},pe=e=>{let t=e.composedPath().find(e=>e instanceof HTMLElement&&e.matches(`a[href], button`));if(!t||(E(),!(t instanceof HTMLAnchorElement))||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||t.hasAttribute(`download`)||t.target&&t.target!==``&&t.target!==`_self`)return;let n=new URL(t.href,u.location.href),r=new URL(u.location.href);if(n.origin!==r.origin||n.pathname!==r.pathname||n.search!==r.search||!n.hash)return;let i=n.hash;try{i=decodeURIComponent(n.hash)}catch{return}let a=document.getElementById(i.slice(1));(a||i===`#top`||i===`#`)&&(e.preventDefault(),u.location.hash===n.hash?history.replaceState(history.state,``,n.hash):history.pushState(history.state,``,n.hash),ce(ue(a??i)))},L=()=>x(le),me=e=>{e.composedPath().find(e=>e instanceof HTMLAnchorElement&&e.hash)&&I()},R=0,z=()=>{P=-1,clearTimeout(R),R=u.setTimeout(I,100)},he=requestAnimationFrame(()=>{he=requestAnimationFrame(le)}),B=new MutationObserver(e=>{e.some(e=>e.type===`attributes`&&(e.target===document.documentElement||e.target===document.body))&&O()}),ge=new MutationObserver(e=>{e.some(e=>[...e.addedNodes,...e.removedNodes].some(e=>e instanceof Element&&(e.matches(`style[data-frameruni-stop-scroll]`)||!!e.querySelector(`style[data-frameruni-stop-scroll]`))))&&O()});B.observe(document.documentElement,{attributes:!0,attributeFilter:[`style`,`class`]}),B.observe(document.body,{attributes:!0,attributeFilter:[`style`,`class`]}),ge.observe(document.head,{subtree:!0,childList:!0}),ge.observe(document.body,{subtree:!0,childList:!0});let _e=()=>{E(),cancelAnimationFrame(he),b.forEach(cancelAnimationFrame),b.clear(),clearTimeout(R),i.scrollPaddingTop=a,u.removeEventListener(`hashchange`,L),u.removeEventListener(`popstate`,L),u.removeEventListener(`resize`,z),u.removeEventListener(`load`,z),u.removeEventListener(`click`,me,!0),B.disconnect(),ge.disconnect(),u.removeEventListener(`wheel`,de),u.removeEventListener(`scroll`,fe),u.removeEventListener(`scrollend`,w,!0),u.removeEventListener(`touchstart`,E),u.removeEventListener(`click`,pe),e.removeEventListener(`change`,E),u.__framerUniversitySmoothScroll?.release===_e&&delete u.__framerUniversitySmoothScroll};return u.__framerUniversitySmoothScroll={release:_e},u.addEventListener(`wheel`,de,{passive:!1}),u.addEventListener(`scroll`,fe,{passive:!0}),u.addEventListener(`scrollend`,w,!0),u.addEventListener(`touchstart`,E,{passive:!0}),u.addEventListener(`click`,pe),u.addEventListener(`hashchange`,L),u.addEventListener(`popstate`,L),u.addEventListener(`resize`,z),u.addEventListener(`load`,z),u.addEventListener(`click`,me,!0),e.addEventListener(`change`,E),O(),I(),_e},[t,n,r]),/*#__PURE__*/ c(`div`,{"data-build":`smooth-scroll-prod-20261031-01`,"aria-hidden":`true`,"data-smooth-scroll-host":``,style:{position:`relative`,width:`100%`,height:`100%`,minWidth:r?24:0,minHeight:r?24:0,boxSizing:`border-box`,border:`none`,borderRadius:0,pointerEvents:`none`}})}var S;function C(){return(C=e((()=>{n(),l(),i(),m(),S=(e,t,n)=>Math.max(t,Math.min(n,e)),ee(x,{enabled:{type:_.Boolean,title:`Enabled`,defaultValue:!0,enabledTitle:`Yes`,disabledTitle:`No`},intensity:{type:_.Number,title:`Intensity`,min:0,max:100,step:1,defaultValue:50,unit:`%`,displayStepper:!0,description:`More components at [Framer University](https://frameruni.link/cc).`}}),x.displayName=`Smooth Scroll`})))()}function w(e,t,n){return t in e?Object.defineProperty(e,t,{value:n,enumerable:!0,configurable:!0,writable:!0}):e[t]=n,e}function T(e){return typeof e==`function`?e():e}function E(e,t){return it[e]>it[t]}function D(e){let t;for(let n of e){let e=T(n);if((t===void 0||E(e,t))&&(t=e),t===`user-blocking`)break}return t}function O(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function k(e,...t){if(!e)throw Error(`Assertion Error`+(t.length>0?`: `+t.join(` `):``))}function A(e){throw Error(`Unexpected value: ${e}`)}function j(e,t,n,r){k(e>=t,e,`outside lower bound for`,r),k(e<=n,e,`outside upper bound for`,r)}function M(e){return typeof e==`string`}function N(e){return Number.isFinite(e)}function P(e){return e===null}function F(e){if(P(e))return 0;switch(e.type){case`array`:return 1;case`boolean`:return 2;case`color`:return 3;case`date`:return 4;case`enum`:return 5;case`file`:return 6;case`responsiveimage`:return 10;case`link`:return 7;case`number`:return 8;case`object`:return 9;case`richtext`:return 11;case`string`:return 12;case`vectorsetitem`:return 13;default:A(e)}}function se(e){let t=e.readUint16(),n=[];for(let r=0;r<t;r++){let t=V.read(e);n.push(t)}return{type:`array`,value:n}}function ce(e,t){for(let n of(e.writeUint16(t.value.length),t.value))V.write(e,n)}function I(e,t,n){let r=e.value.length,i=t.value.length;if(r<i)return-1;if(r>i)return 1;for(let i=0;i<r;i++){let r=e.value[i],a=t.value[i],o=V.compare(r,a,n);if(o!==0)return o}return 0}function le(e){return{type:`boolean`,value:e.readUint8()!==0}}function ue(e,t){e.writeUint8(+!!t.value)}function de(e,t){return e.value<t.value?-1:+(e.value>t.value)}function fe(e){return{type:`color`,value:e.readString()}}function pe(e,t){e.writeString(t.value)}function L(e,t){return e.value<t.value?-1:+(e.value>t.value)}function me(e){let t=e.readInt64();return{type:`date`,value:new Date(t).toISOString()}}function R(e,t){let n=new Date(t.value).getTime();e.writeInt64(n)}function z(e,t){let n=new Date(e.value),r=new Date(t.value);return n<r?-1:+(n>r)}function he(e){return{type:`enum`,value:e.readString()}}function B(e,t){e.writeString(t.value)}function ge(e,t){return e.value<t.value?-1:+(e.value>t.value)}function _e(e){return{type:`file`,value:e.readString()}}function ve(e,t){e.writeString(t.value)}function ye(e,t){return e.value<t.value?-1:+(e.value>t.value)}function be(e){return{type:`link`,value:e.readJson()}}function xe(e,t){e.writeJson(t.value)}function Se(e,t){let n=JSON.stringify(e.value),r=JSON.stringify(t.value);return n<r?-1:+(n>r)}function Ce(e){return{type:`number`,value:e.readFloat64()}}function we(e,t){e.writeFloat64(t.value)}function Te(e,t){return e.value<t.value?-1:+(e.value>t.value)}function Ee(e){let t=e.readUint16(),n={};for(let r=0;r<t;r++){let t=e.readString();n[t]=V.read(e)}return{type:`object`,value:n}}function De(e,t){let n=Object.entries(t.value);for(let[t,r]of(e.writeUint16(n.length),n))e.writeString(t),V.write(e,r)}function Oe(e,t,n){let r=Object.keys(e.value).sort(),i=Object.keys(t.value).sort();if(r.length<i.length)return-1;if(r.length>i.length)return 1;for(let a=0;a<r.length;a++){let o=r[a],s=i[a];if(o<s)return-1;if(o>s)return 1;let c=e.value[o]??null,l=t.value[s]??null,u=V.compare(c,l,n);if(u!==0)return u}return 0}function ke(e){return{type:`responsiveimage`,value:e.readJson()}}function Ae(e,t){e.writeJson(t.value)}function je(e,t){let n=JSON.stringify(e.value),r=JSON.stringify(t.value);return n<r?-1:+(n>r)}function Me(e){let t=e.readInt8();if(t===0)return{type:`richtext`,value:e.readUint32()};if(t===1)return{type:`richtext`,value:e.readString()};throw Error(`Invalid rich text pointer`)}function Ne(e,t){if(N(t.value))e.writeInt8(0),e.writeUint32(t.value);else if(M(t.value))e.writeInt8(1),e.writeString(t.value);else throw Error(`Invalid rich text pointer`)}function Pe(e,t){let n=e.value,r=t.value;if(N(n)&&N(r)||M(n)&&M(r))return n<r?-1:+(n>r);throw Error(`Invalid rich text pointer`)}function Fe(e){return{type:`string`,value:e.readString()}}function Ie(e,t){e.writeString(t.value)}function Le(e,t,n){let r=e.value,i=t.value;return n.type===0&&(r=e.value.toLowerCase(),i=t.value.toLowerCase()),r<i?-1:+(r>i)}function Re(e){return{type:`vectorsetitem`,value:e.readUint32()}}function ze(e,t){e.writeUint32(t.value)}function Be(e,t){let n=e.value,r=t.value;return n<r?-1:+(n>r)}async function Ve(e){let t=Math.floor(mt*(Math.random()+1)*2**(e-1));await new Promise(e=>{setTimeout(e,t)})}async function He(e,t){let n=We(t),r=[],i=0;for(let e of n)r.push(`${e.from}-${e.to-1}`),i+=e.to-e.from;let a=new URL(e),o=r.join(`,`);a.searchParams.set(`range`,o);let s=await gt(a);if(s.status!==200)throw Error(`Request failed: ${s.status} ${s.statusText}`);let c=await s.arrayBuffer(),l=new Uint8Array(c);let u=new _t,d=0;for(let e of n){let t=e.to-e.from,n=d+t,r=l.length===i?l.subarray(d,n):l.subarray(e.from,e.to);u.write(e.from,r),d=n}return t.map(e=>u.read(e.from,e.to-e.from))}function Ue(e,t){let n=e.length+t.length,r=new Uint8Array(n);return r.set(e,0),r.set(t,e.length),r}function We(e){k(e.length>0,`Must have at least one range`);let t=[...e].sort((e,t)=>e.from-t.from),n=[];for(let e of t){let t=n.length-1,r=n[t];r&&e.from<=r.to?n[t]={from:r.from,to:Math.max(r.to,e.to)}:n.push(e)}return n}function Ge(e){let t={},n=e.readUint16();for(let r=0;r<n;r++){let n=e.readString();t[n]=V.read(e)}return t}function*Ke(e){for(let t of e)yield*t.prioritySources}var qe,V,Je,Ye,Xe,Ze,Qe,$e,et,tt,nt,rt,it,H,at,ot,st,ct,lt,ut,U,W,dt,G,ft,pt,mt,ht,gt,_t,K,vt,yt;function bt(){return(bt=e((()=>{m(),Je=Object.create,Ye=Object.defineProperty,Xe=Object.getOwnPropertyDescriptor,Ze=Object.getOwnPropertyNames,Qe=Object.getPrototypeOf,$e=Object.prototype.hasOwnProperty,et=(e,t)=>function(){try{return t||(0,e[Ze(e)[0]])((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}},tt=(e,t,n,r)=>{if(t&&typeof t==`object`||typeof t==`function`)for(let i of Ze(t))$e.call(e,i)||i===n||Ye(e,i,{get:()=>t[i],enumerable:!(r=Xe(t,i))||r.enumerable});return e},nt=(e,t,n)=>(n=e==null?{}:Je(Qe(e)),tt(!t&&e&&e.__esModule?n:Ye(n,`default`,{value:e,enumerable:!0}),e)),rt=nt(et({"../../../node_modules/dataloader/index.js"(e,t){var n,r=/* @__PURE__ */ function(){function e(e,t){if(typeof e!=`function`)throw TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but got: `+e+`.`);this._batchLoadFn=e,this._maxBatchSize=function(e){if(e&&!1===e.batch)return 1;var t=e&&e.maxBatchSize;if(t===void 0)return 1/0;if(typeof t!=`number`||t<1)throw TypeError(`maxBatchSize must be a positive number: `+t);return t}(t),this._batchScheduleFn=function(e){var t=e&&e.batchScheduleFn;if(t===void 0)return i;if(typeof t!=`function`)throw TypeError(`batchScheduleFn must be a function: `+t);return t}(t),this._cacheKeyFn=function(e){var t=e&&e.cacheKeyFn;if(t===void 0)return function(e){return e};if(typeof t!=`function`)throw TypeError(`cacheKeyFn must be a function: `+t);return t}(t),this._cacheMap=function(e){if(e&&!1===e.cache)return null;var t=e&&e.cacheMap;if(t===void 0)return/* @__PURE__ */ new Map;if(t!==null){var n=[`get`,`set`,`delete`,`clear`].filter(function(e){return t&&typeof t[e]!=`function`});if(n.length!==0)throw TypeError(`Custom cacheMap missing methods: `+n.join(`, `))}return t}(t),this._batch=null,this.name=t&&t.name?t.name:null}var t=e.prototype;return t.load=function(e){if(e==null)throw TypeError(`The loader.load() function must be called with a value, but got: `+String(e)+`.`);var t=function(e){var t=e._batch;if(t!==null&&!t.hasDispatched&&t.keys.length<e._maxBatchSize)return t;var n={hasDispatched:!1,keys:[],callbacks:[]};return e._batch=n,e._batchScheduleFn(function(){(function(e,t){var n;if(t.hasDispatched=!0,t.keys.length===0)o(t);else{try{n=e._batchLoadFn(t.keys)}catch(n){return a(e,t,TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function errored synchronously: `+String(n)+`.`))}if(!n||typeof n.then!=`function`)return a(e,t,TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise: `+String(n)+`.`));n.then(function(e){if(!s(e))throw TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array: `+String(e)+`.`);if(e.length!==t.keys.length)throw TypeError(`DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array of the same length as the Array of keys.

Keys:
`+String(t.keys)+`

Values:
`+String(e));o(t);for(var n=0;n<t.callbacks.length;n++){var r=e[n];r instanceof Error?t.callbacks[n].reject(r):t.callbacks[n].resolve(r)}}).catch(function(n){a(e,t,n)})}})(e,n)}),n}(this),n=this._cacheMap,r=this._cacheKeyFn(e);if(n){var i=n.get(r);if(i){var c=t.cacheHits||=[];return new Promise(function(e){c.push(function(){e(i)})})}}t.keys.push(e);var l=new Promise(function(e,n){t.callbacks.push({resolve:e,reject:n})});return n&&n.set(r,l),l},t.loadMany=function(e){if(!s(e))throw TypeError(`The loader.loadMany() function must be called with Array<key> but got: `+e+`.`);for(var t=[],n=0;n<e.length;n++)t.push(this.load(e[n]).catch(function(e){return e}));return Promise.all(t)},t.clear=function(e){var t=this._cacheMap;if(t){var n=this._cacheKeyFn(e);t.delete(n)}return this},t.clearAll=function(){var e=this._cacheMap;return e&&e.clear(),this},t.prime=function(e,t){var n=this._cacheMap;if(n){var r,i=this._cacheKeyFn(e);n.get(i)===void 0&&(t instanceof Error?(r=Promise.reject(t)).catch(function(){}):r=Promise.resolve(t),n.set(i,r))}return this},e}(),i=typeof process==`object`&&typeof process.nextTick==`function`?function(e){n||=Promise.resolve(),n.then(function(){process.nextTick(e)})}:typeof setImmediate==`function`?function(e){setImmediate(e)}:function(e){setTimeout(e)};function a(e,t,n){o(t);for(var r=0;r<t.keys.length;r++)e.clear(t.keys[r]),t.callbacks[r].reject(n)}function o(e){if(e.cacheHits)for(var t=0;t<e.cacheHits.length;t++)e.cacheHits[t]()}function s(e){return typeof e==`object`&&!!e&&typeof e.length==`number`&&(e.length===0||e.length>0&&Object.prototype.hasOwnProperty.call(e,e.length-1))}t.exports=r}})(),1),it={background:0,"user-visible":1,"user-blocking":2},H={Uint8:1,Uint16:2,Uint32:4,BigUint64:8,Int8:1,Int16:2,Int32:4,BigInt64:8,Float32:4,Float64:8},at=(qe=class e{getOffset(){return this.offset}ensureLength(e){let t=this.bytes.length;if(!(this.offset+e<=t))throw Error(`Reading out of bounds`)}readUint8(){let e=H.Uint8;this.ensureLength(e);let t=this.view.getUint8(this.offset);return this.offset+=e,t}readUint16(){let e=H.Uint16;this.ensureLength(e);let t=this.view.getUint16(this.offset);return this.offset+=e,t}readUint32(){let e=H.Uint32;this.ensureLength(e);let t=this.view.getUint32(this.offset);return this.offset+=e,t}readUint64(){let e=this.readBigUint64();return Number(e)}readBigUint64(){let e=H.BigUint64;this.ensureLength(e);let t=this.view.getBigUint64(this.offset);return this.offset+=e,t}readInt8(){let e=H.Int8;this.ensureLength(e);let t=this.view.getInt8(this.offset);return this.offset+=e,t}readInt16(){let e=H.Int16;this.ensureLength(e);let t=this.view.getInt16(this.offset);return this.offset+=e,t}readInt32(){let e=H.Int32;this.ensureLength(e);let t=this.view.getInt32(this.offset);return this.offset+=e,t}readInt64(){let e=this.readBigInt64();return Number(e)}readBigInt64(){let e=H.BigInt64;this.ensureLength(e);let t=this.view.getBigInt64(this.offset);return this.offset+=e,t}readFloat32(){let e=H.Float32;this.ensureLength(e);let t=this.view.getFloat32(this.offset);return this.offset+=e,t}readFloat64(){let e=H.Float64;this.ensureLength(e);let t=this.view.getFloat64(this.offset);return this.offset+=e,t}readBytes(e){let t=this.offset,n=t+e,r=this.bytes.subarray(t,n);return this.offset=n,r}readString(){let t=this.readUint32(),n=this.readBytes(t);return e.textDecoder.decode(n)}readJson(){let e=this.readString();return JSON.parse(e)}constructor(e){w(this,`bytes`,void 0),w(this,`offset`,0),w(this,`view`,void 0),this.bytes=e,this.view=O(this.bytes)}},w(qe,`textDecoder`,new TextDecoder),qe),ot=1024,st=1.5,ct=e=>2**e-1,lt=e=>-(2**(e-1)),ut=e=>2**(e-1)-1,U={Uint8:0,Uint16:0,Uint32:0,Uint64:0,BigUint64:0,Int8:lt(8),Int16:lt(16),Int32:lt(32),Int64:-(2**53-1),BigInt64:-(BigInt(2)**BigInt(63))},W={Uint8:ct(8),Uint16:ct(16),Uint32:ct(32),Uint64:2**53-1,BigUint64:BigInt(2)**BigInt(64)-BigInt(1),Int8:ut(8),Int16:ut(16),Int32:ut(32),Int64:2**53-1,BigInt64:BigInt(2)**BigInt(63)-BigInt(1)},dt=class{getOffset(){return this.offset}slice(e=0,t=this.offset){return this.bytes.slice(e,t)}subarray(e=0,t=this.offset){return this.bytes.subarray(e,t)}ensureLength(e){let t=this.bytes.length;if(this.offset+e<=t)return;let n=new Uint8Array(Math.ceil(t*st)+e);n.set(this.bytes),this.bytes=n,this.view=O(n)}writeUint8(e){j(e,U.Uint8,W.Uint8,`Uint8`);let t=H.Uint8;this.ensureLength(t),this.view.setUint8(this.offset,e),this.offset+=t}writeUint16(e){j(e,U.Uint16,W.Uint16,`Uint16`);let t=H.Uint16;this.ensureLength(t),this.view.setUint16(this.offset,e),this.offset+=t}writeUint32(e){j(e,U.Uint32,W.Uint32,`Uint32`);let t=H.Uint32;this.ensureLength(t),this.view.setUint32(this.offset,e),this.offset+=t}writeUint64(e){j(e,U.Uint64,W.Uint64,`Uint64`);let t=BigInt(e);this.writeBigUint64(t)}writeBigUint64(e){j(e,U.BigUint64,W.BigUint64,`BigUint64`);let t=H.BigUint64;this.ensureLength(t),this.view.setBigUint64(this.offset,e),this.offset+=t}writeInt8(e){j(e,U.Int8,W.Int8,`Int8`);let t=H.Int8;this.ensureLength(t),this.view.setInt8(this.offset,e),this.offset+=t}writeInt16(e){j(e,U.Int16,W.Int16,`Int16`);let t=H.Int16;this.ensureLength(t),this.view.setInt16(this.offset,e),this.offset+=t}writeInt32(e){j(e,U.Int32,W.Int32,`Int32`);let t=H.Int32;this.ensureLength(t),this.view.setInt32(this.offset,e),this.offset+=t}writeInt64(e){j(e,U.Int64,W.Int64,`Int64`);let t=BigInt(e);this.writeBigInt64(t)}writeBigInt64(e){j(e,U.BigInt64,W.BigInt64,`BigInt64`);let t=H.BigInt64;this.ensureLength(t),this.view.setBigInt64(this.offset,e),this.offset+=t}writeFloat32(e){let t=H.Float32;this.ensureLength(t),this.view.setFloat32(this.offset,e),this.offset+=t}writeFloat64(e){let t=H.Float64;this.ensureLength(t),this.view.setFloat64(this.offset,e),this.offset+=t}writeBytes(e){let t=e.length;this.ensureLength(t),this.bytes.set(e,this.offset),this.offset+=t}encodeString(e){let t=this.encodedStrings.get(e);if(t)return t;let n=this.encoder.encode(e);return this.encodedStrings.set(e,n),n}writeString(e){let t=this.encodeString(e),n=t.length;this.writeUint32(n),this.writeBytes(t)}writeJson(e){let t=JSON.stringify(e);this.writeString(t)}constructor(){w(this,`offset`,0),w(this,`bytes`,new Uint8Array(ot)),w(this,`view`,O(this.bytes)),w(this,`encoder`,new TextEncoder),w(this,`encodedStrings`,/* @__PURE__ */ new Map)}},G=class e{static fromString(t){let[n,r,i]=t.split(`/`).map(Number);return k(N(n),`Invalid chunkId`),k(N(r),`Invalid offset`),k(N(i),`Invalid length`),new e(n,r,i)}toString(){return`${this.chunkId}/${this.offset}/${this.length}`}static read(t){let n=t.readUint16(),r=t.readUint32(),i=t.readUint32();return new e(n,r,i)}write(e){e.writeUint16(this.chunkId),e.writeUint32(this.offset),e.writeUint32(this.length)}compare(e){return this.chunkId<e.chunkId?-1:this.chunkId>e.chunkId?1:this.offset<e.offset?-1:this.offset>e.offset?1:(k(this.length===e.length),0)}constructor(e,t,n){w(this,`chunkId`,void 0),w(this,`offset`,void 0),w(this,`length`,void 0),this.chunkId=e,this.offset=t,this.length=n}},(e=>{e.read=function(e){let t=e.readUint8();switch(t){case 0:return null;case 1:return se(e);case 2:return le(e);case 3:return fe(e);case 4:return me(e);case 5:return he(e);case 6:return _e(e);case 7:return be(e);case 8:return Ce(e);case 9:return Ee(e);case 10:return ke(e);case 11:return Me(e);case 12:return Fe(e);case 13:return Re(e);default:A(t)}},e.write=function(e,t){let n=F(t);if(e.writeUint8(n),!P(t))switch(t.type){case`array`:return ce(e,t);case`boolean`:return ue(e,t);case`color`:return pe(e,t);case`date`:return R(e,t);case`enum`:return B(e,t);case`file`:return ve(e,t);case`link`:return xe(e,t);case`number`:return we(e,t);case`object`:return De(e,t);case`responsiveimage`:return Ae(e,t);case`richtext`:return Ne(e,t);case`vectorsetitem`:return ze(e,t);case`string`:return Ie(e,t);default:A(t)}},e.compare=function(e,t,n){let r=F(e),i=F(t);if(r<i)return-1;if(r>i)return 1;if(P(e)||P(t))return 0;switch(e.type){case`array`:return k(t.type===`array`),I(e,t,n);case`boolean`:return k(t.type===`boolean`),de(e,t);case`color`:return k(t.type===`color`),L(e,t);case`date`:return k(t.type===`date`),z(e,t);case`enum`:return k(t.type===`enum`),ge(e,t);case`file`:return k(t.type===`file`),ye(e,t);case`link`:return k(t.type===`link`),Se(e,t);case`number`:return k(t.type===`number`),Te(e,t);case`object`:return k(t.type===`object`),Oe(e,t,n);case`responsiveimage`:return k(t.type===`responsiveimage`),je(e,t);case`richtext`:return k(t.type===`richtext`),Pe(e,t);case`vectorsetitem`:return k(t.type===`vectorsetitem`),Be(e,t);case`string`:return k(t.type===`string`),Le(e,t,n);default:A(e)}}})(V||={}),ft=class e{sortEntries(){this.entries.sort((e,t)=>{for(let n=0;n<this.fieldNames.length;n++){let r=e.values[n],i=t.values[n],a=V.compare(r,i,this.options.collation);if(a!==0)return a}return e.pointer.compare(t.pointer)})}static async deserialize(t,n){let r=new at(t),i=r.readJson(),a=r.readUint8(),o=[];for(let e=0;e<a;e++){let e=r.readString();o.push(e)}let s=new e(o,{collation:i}),c=r.readUint32(),l=()=>{let e=[];for(let t=0;t<a;t++){let t=V.read(r);e.push(t)}let t=G.read(r);s.entries.push({values:e,pointer:t})};for(let e=0;e<c;e++){let e=n?.();e&&await e,l()}return s}serialize(){let e=new dt;for(let t of(e.writeJson(this.options.collation),e.writeUint8(this.fieldNames.length),this.fieldNames))e.writeString(t);for(let t of(this.sortEntries(),e.writeUint32(this.entries.length),this.entries)){let{values:n,pointer:r}=t;for(let t of n)V.write(e,t);r.write(e)}return e.subarray()}addItem(e,t){let n=this.fieldNames.map(t=>e.getField(t)??null);this.entries.push({values:n,pointer:t})}constructor(e,t){w(this,`fieldNames`,void 0),w(this,`options`,void 0),w(this,`entries`,[]),this.fieldNames=e,this.options=t}},pt=3,mt=250,ht=[408,429,500,502,503,504],gt=async(e,t)=>{let n=0;for(;;){try{let r=await fetch(e,t);if(!ht.includes(r.status)||++n>pt)return r}catch(e){if(t?.signal?.aborted||++n>pt)throw e}await Ve(n)}},_t=class{read(e,t){for(let n of this.chunks){if(e<n.start)break;if(e>n.end)continue;if(e+t>n.end)break;let r=e-n.start,i=r+t;return n.data.slice(r,i)}throw Error(`Missing data`)}write(e,t){let n=e,r=n+t.length,i=0,a=this.chunks.length;for(;i<a;i++){let e=this.chunks[i];if(k(e,`Missing chunk`),!(n>e.end)){if(n>e.start){let r=n-e.start;t=Ue(e.data.subarray(0,r),t),n=e.start}break}}for(;a>i;a--){let e=this.chunks[a-1];if(k(e,`Missing chunk`),!(r<e.start)){if(r<e.end){let n=r-e.start,i=e.data.subarray(n);t=Ue(t,i),r=e.end}break}}let o={start:n,end:r,data:t},s=a-i;this.chunks.splice(i,s,o)}constructor(){w(this,`chunks`,[])}},K=class{async loadModel(){let[e]=await He(this.options.url,[this.options.range]);return k(e,`Failed to load model`),ft.deserialize(e,()=>{let e=D(this.modelPrioritySources);if(e)return p({batch:!0,priority:e})})}async getModel(e){return this.model||(e&&this.modelPrioritySources.add(e),this.modelPromise??=this.loadModel().finally(()=>{this.modelPrioritySources.clear()}),this.model??=await this.modelPromise),this.model}async lookupItems(e,t){k(e.length===this.fields.length,`Invalid query length`);let n=[(await this.getModel(t)).entries];for(let[r,i]of e.entries()){let e=[];for(let a of n){let n,o=t?p({batch:!0,priority:T(t)}):void 0;switch(o&&await o,i.type){case`All`:n=[a];break;case`Equals`:n=this.queryEquals(a,i,r);break;case`NotEquals`:n=this.queryNotEquals(a,i,r);break;case`LessThan`:n=this.queryLessThan(a,i,r);break;case`GreaterThan`:n=this.queryGreaterThan(a,i,r);break;case`Contains`:n=await this.queryContains(a,i,r,t);break;case`StartsWith`:n=await this.queryStartsWith(a,i,r,t);break;case`EndsWith`:n=await this.queryEndsWith(a,i,r,t);break;default:A(i)}e.push(...n)}n=e}let r=[];for(let e of n)for(let n of e){let e=t?p({batch:!0,priority:T(t)}):void 0;e&&await e;let i={};for(let e=0;e<this.options.fieldNames.length;e++){let t=this.options.fieldNames[e];i[t]=n.values[e]}r.push({pointer:n.pointer.toString(),data:i})}return r}queryEquals(e,t,n){let r=this.getLeftMost(e,n,t.value),i=this.getRightMost(e,n,t.value),a=e.slice(r,i+1);return a.length>0?[a]:[]}queryNotEquals(e,t,n){let r=this.getLeftMost(e,n,t.value),i=this.getRightMost(e,n,t.value),a=[],o=e.slice(0,r);o.length>0&&a.push(o);let s=e.slice(i+1);return s.length>0&&a.push(s),a}queryLessThan(e,t,n){let r=this.getRightMost(e,n,null);if(e=e.slice(r+1),t.inclusive){let r=this.getRightMost(e,n,t.value),i=e.slice(0,r+1);return i.length>0?[i]:[]}let i=this.getLeftMost(e,n,t.value),a=e.slice(0,i);return a.length>0?[a]:[]}queryGreaterThan(e,t,n){let r=this.getRightMost(e,n,null);if(e=e.slice(r+1),t.inclusive){let r=this.getLeftMost(e,n,t.value),i=e.slice(r);return i.length>0?[i]:[]}let i=this.getRightMost(e,n,t.value),a=e.slice(i+1);return a.length>0?[a]:[]}queryContains(e,t,n,r){return this.findItems(e,n,r,e=>{if(e?.type!==_.String||t.value?.type!==_.String)return!1;let n=e.value,r=t.value.value;return this.collation.type===0&&(n=n.toLowerCase(),r=r.toLowerCase()),n.includes(r)})}queryStartsWith(e,t,n,r){return this.findItems(e,n,r,e=>{if(e?.type!==_.String||t.value?.type!==_.String)return!1;let n=e.value,r=t.value.value;return this.collation.type===0&&(n=n.toLowerCase(),r=r.toLowerCase()),n.startsWith(r)})}queryEndsWith(e,t,n,r){return this.findItems(e,n,r,e=>{if(e?.type!==_.String||t.value?.type!==_.String)return!1;let n=e.value,r=t.value.value;return this.collation.type===0&&(n=n.toLowerCase(),r=r.toLowerCase()),n.endsWith(r)})}getLeftMost(e,t,n){let r=0,i=e.length;for(;r<i;){let a=r+i>>1,o=e[a].values[t];0>V.compare(o,n,this.collation)?r=a+1:i=a}return r}getRightMost(e,t,n){let r=0,i=e.length;for(;r<i;){let a=r+i>>1,o=e[a].values[t];V.compare(o,n,this.collation)>0?i=a:r=a+1}return i-1}async findItems(e,t,n,r){let i=[],a=0;for(let o=0;o<e.length;o++){let s=n?p({batch:!0,priority:T(n)}):void 0;s&&await s;let c=e[o].values[t];if(!r(c)){if(a<o){let t=e.slice(a,o);i.push(t)}a=o+1}}if(a<e.length){let t=e.slice(a);i.push(t)}return i}constructor(e){w(this,`options`,void 0),w(this,`schema`,void 0),w(this,`fields`,void 0),w(this,`supportedLookupTypes`,[`All`,`Equals`,`NotEquals`,`LessThan`,`GreaterThan`,`Contains`,`StartsWith`,`EndsWith`]),w(this,`modelPromise`,void 0),w(this,`model`,void 0),w(this,`modelPrioritySources`,/* @__PURE__ */ new Set),w(this,`collation`,void 0),this.options=e;let t={},n=[];for(let e of this.options.fieldNames){let r=this.options.collectionSchema[e];k(r,`Missing definition for field`,e),t[e]=r,n.push({type:`Identifier`,name:e})}this.schema=t,this.fields=n,this.collation=this.options.collation}},vt=class{scanItems(e){return this.itemsPromise?this.isScanning&&e&&this.scanPrioritySources.add(e):(this.isScanning=!0,e&&this.scanPrioritySources.add(e),this.itemsPromise=gt(this.url).then(async e=>{if(!e.ok)throw Error(`Request failed: ${e.status} ${e.statusText}`);let t=await e.arrayBuffer(),n=new at(new Uint8Array(t)),r=[],i=n.readUint32();for(let e=0;e<i;e++){let e=D(this.scanPrioritySources),t=e?p({batch:!0,priority:e}):void 0;t&&await t;let i=n.getOffset(),a=Ge(n),o=n.getOffset()-i,s=new G(this.id,i,o).toString(),c={pointer:s,data:a};this.itemLoader.prime({pointer:s,prioritySources:/* @__PURE__ */ new Set},c),r.push(c)}return r}).finally(()=>{this.isScanning=!1,this.scanPrioritySources.clear()})),this.itemsPromise}resolveItem(e,t){let n=this.itemPrioritySources.get(e);n||(n=/* @__PURE__ */ new Set,this.itemPrioritySources.set(e,n)),t&&n.add(t);let r=this.itemLoader.load({pointer:e,prioritySources:n}),i=()=>this.itemPrioritySources.delete(e);return r.then(i,i),r}constructor(e,t){w(this,`id`,void 0),w(this,`url`,void 0),w(this,`itemsPromise`,void 0),w(this,`isScanning`,!1),w(this,`scanPrioritySources`,/* @__PURE__ */ new Set),w(this,`itemPrioritySources`,/* @__PURE__ */ new Map),w(this,`itemLoader`,new rt.default(async e=>{let t=e.map(({pointer:e})=>{let t=G.fromString(e);return{from:t.offset,to:t.offset+t.length}}),n=await He(this.url,t),r=[];for(let t=0;t<n.length;t++){let i=D(Ke(e)),a=i?p({batch:!0,priority:i}):void 0;a&&await a;let o=n[t];k(o,`Missing range bytes`);let s=Ge(new at(o)),c=e[t]?.pointer;k(c,`Missing pointer`),r.push({pointer:c,data:s})}return r},{maxBatchSize:250,cacheKeyFn:e=>e.pointer})),this.id=e,this.url=t}},yt=class{async scanItems(e){return(await Promise.all(this.chunks.map(async t=>t.scanItems(e)))).flat()}resolveItems(e,t){return Promise.all(e.map(e=>{let n=G.fromString(e),r=this.chunks[n.chunkId];return k(r,`Missing chunk`),r.resolveItem(e,t)}))}compareItems(e,t){let n=G.fromString(e.pointer),r=G.fromString(t.pointer);return n.compare(r)}compareValues(e,t,n){return V.compare(e,t,n)}constructor(e){w(this,`options`,void 0),w(this,`id`,void 0),w(this,`schema`,void 0),w(this,`indexes`,void 0),w(this,`resolveRichText`,void 0),w(this,`resolveVectorSetItem`,void 0),w(this,`chunks`,void 0),this.options=e,this.chunks=this.options.chunks.map((e,t)=>new vt(t,e)),this.schema=e.schema,this.indexes=e.indexes,this.resolveRichText=e.resolveRichText,this.resolveVectorSetItem=e.resolveVectorSetItem,this.id=e.id}}})))()}function xt(e){return typeof e==`object`&&!!e&&!/*#__PURE__*/ s(e)&&Et in e}function St(e,...t){if(!e)throw Error(`Assertion Error`+(t.length>0?`: `+t.join(` `):``))}function Ct(e,t,n){for(let[r,i]of Object.entries(t)){let t=e[r];typeof i==`number`?e[r]=n(i,t):wt(t,i,n)}}function wt(e,t,n){if(typeof t!=`number`){if(Array.isArray(t)){if(!Array.isArray(e))return;let[r]=t;for(let t=0;t<e.length;t++){let i=e[t];typeof r==`number`?e[t]=n(r,i):wt(i,r,n)}return}typeof e!=`object`||!e||Array.isArray(e)||Ct(e,t,n)}}function Tt(e){let n=/* @__PURE__ */ new Map;return r=>{let i=n.get(r);if(i)return i;let a=function n(r){switch(r[0]){case 1:{let[,...e]=r,i=e.map(n);return/*#__PURE__*/ o(t,void 0,...i)}case 2:{let[,e,...t]=r,i=t.map(n);return/*#__PURE__*/ o(h,e,...i)}case 3:{let[,t,i,a]=r;Ct(i,a,(t,r)=>{if(t===1)return r&&n(r);if(typeof r!=`string`)return r;let i=e[r];return i?(xt(i)&&i.preload(),i):r});let o=e[t];return St(o,`Module not found`),xt(o)&&o.preload(),/*#__PURE__*/ c(v,{componentIdentifier:t,children:e=>/*#__PURE__*/ c(te,{component:o,props:{...e,...i}})})}case 4:{let[,e,t,...i]=r,a=i.map(n);return o(e===`a`?d.a:e,t,...a)}case 5:{let[,e]=r;return e}}}(JSON.parse(r));return n.set(r,a),a}}var q,J,Et,Dt,Ot;function kt(){return(kt=e((()=>{l(),m(),i(),Et=`preload`,Dt=((q=Dt||{})[q.Fragment=1]=`Fragment`,q[q.Link=2]=`Link`,q[q.Module=3]=`Module`,q[q.Tag=4]=`Tag`,q[q.Text=5]=`Text`,q),Ot=((J=Ot||{})[J.RichText=1]=`RichText`,J[J.VectorSetItem=2]=`VectorSetItem`,J)})))()}var Y,X,At,Z,jt,Mt,Nt,Pt,Q,Ft,It,Lt,Rt,zt,Bt,Vt,Ht,Ut,Wt,Gt,Kt,qt,Jt,Yt,Xt,Zt,Qt,$t,en,tn,nn,rn,an,$,on,sn,cn;function ln(){return(ln=e((()=>{m(),bt(),kt(),Y={a4kig8uxX:{isNullable:!0,type:_.String},bzn0q0rI4:{isNullable:!0,type:_.String},C1YnpAIb9:{isNullable:!0,type:_.String},createdAt:{isNullable:!0,type:_.Date},Etd9Adx9n:{isNullable:!0,type:_.String},GYEQ2203D:{isNullable:!0,type:_.String},hn35P8f3e:{isNullable:!0,type:_.String},hPRWw3I4U:{isNullable:!0,type:_.String},id:{isNullable:!1,type:_.String},iEvMQM05d:{isNullable:!0,type:_.RichText},j5ItudEGG:{isNullable:!0,type:_.RichText},L5HfrTRYz:{isNullable:!0,type:_.String},mTpG5ix9h:{isNullable:!0,type:_.ResponsiveImage},nextItemId:{isNullable:!0,type:_.String},NoO002U5y:{isNullable:!0,type:_.String},previousItemId:{isNullable:!0,type:_.String},Tlat__bwA:{isNullable:!0,type:_.ResponsiveImage},uIUS7oGo1:{isNullable:!0,type:_.String},updatedAt:{isNullable:!0,type:_.Date},vK5CZfvHm:{isNullable:!0,type:_.String},vQgcU17YJ:{isNullable:!0,type:_.RichText},WZy9FFTA4:{isNullable:!0,type:_.ResponsiveImage},x0q3nTVr0:{isNullable:!0,type:_.String},xV_X_XYA4:{isNullable:!0,type:_.ResponsiveImage},xXmACvbwL:{isNullable:!0,type:_.Date}},X=new URL(`./Y2vUqnh7n-indexes-default-0.framercms`, import.meta.url).href.replace(`/modules/`,`/cms/`),At=[`id`],Z={type:1},jt=[`previousItemId`],Mt=[`nextItemId`],Nt=[`id`,`x0q3nTVr0`],Pt=[`x0q3nTVr0`,`id`],Q={type:0},Ft=[`GYEQ2203D`],It=[`x0q3nTVr0`],Lt=[`mTpG5ix9h`],Rt=[`xXmACvbwL`],zt=[`C1YnpAIb9`],Bt=[`Etd9Adx9n`],Vt=[`vK5CZfvHm`],Ht=[`bzn0q0rI4`],Ut=[`uIUS7oGo1`],Wt=[`NoO002U5y`],Gt=[`hn35P8f3e`],Kt=[`hPRWw3I4U`],qt=[`L5HfrTRYz`],Jt=[`a4kig8uxX`],Yt=[`xV_X_XYA4`],Xt=[`WZy9FFTA4`],Zt=[`Tlat__bwA`],Qt=[`j5ItudEGG`],$t=[`vQgcU17YJ`],en=[`iEvMQM05d`],tn=[],nn=e=>{let t=tn[e];if(t)return t().then(e=>e.default)},rn=Tt({}),an=new ne,$={collectionByLocaleId:{default:new yt({chunks:[new URL(`./Y2vUqnh7n-chunk-default-0.framercms`, import.meta.url).href.replace(`/modules/`,`/cms/`)],id:`b7c0d367-1daf-4b61-94c8-0aef6ac6d5f6default`,indexes:[new K({collation:Z,collectionSchema:Y,fieldNames:At,range:{from:0,to:97},url:X}),new K({collation:Z,collectionSchema:Y,fieldNames:jt,range:{from:97,to:193},url:X}),new K({collation:Z,collectionSchema:Y,fieldNames:Mt,range:{from:193,to:285},url:X}),new K({collation:Z,collectionSchema:Y,fieldNames:Nt,range:{from:285,to:440},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Pt,range:{from:440,to:595},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Ft,range:{from:595,to:702},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:It,range:{from:702,to:809},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Lt,range:{from:809,to:874},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Rt,range:{from:874,to:939},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:zt,range:{from:939,to:1068},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Bt,range:{from:1068,to:1202},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Vt,range:{from:1202,to:1279},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Ht,range:{from:1279,to:1356},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Ut,range:{from:1356,to:1433},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Wt,range:{from:1433,to:1907},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Gt,range:{from:1907,to:2013},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Kt,range:{from:2013,to:2121},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:qt,range:{from:2121,to:2227},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Jt,range:{from:2227,to:2373},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Yt,range:{from:2373,to:2438},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Xt,range:{from:2438,to:2503},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Zt,range:{from:2503,to:2568},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:Qt,range:{from:2568,to:3353},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:$t,range:{from:3353,to:4330},url:X}),new K({collation:Q,collectionSchema:Y,fieldNames:en,range:{from:4330,to:5947},url:X})],resolveRichText:rn,resolveVectorSetItem:nn,schema:Y})},displayName:`Projects`,id:`b7c0d367-1daf-4b61-94c8-0aef6ac6d5f6`},ee($,{GYEQ2203D:{defaultValue:``,title:`Title`,type:_.String},x0q3nTVr0:{preventLocalization:!1,title:`Slug`,type:_.String},mTpG5ix9h:{title:`Main Image`,type:_.ResponsiveImage},xXmACvbwL:{title:`Date`,type:_.Date},C1YnpAIb9:{defaultValue:``,title:`Category`,type:_.String},Etd9Adx9n:{defaultValue:``,title:`Company Name`,type:_.String},vK5CZfvHm:{defaultValue:``,title:`Quote`,type:_.String},bzn0q0rI4:{defaultValue:``,title:`Client Name`,type:_.String},uIUS7oGo1:{defaultValue:``,title:`Client position`,type:_.String},NoO002U5y:{defaultValue:``,title:`Intro`,type:_.String},hn35P8f3e:{defaultValue:``,title:`Metric 1`,type:_.String},hPRWw3I4U:{defaultValue:``,title:`Metric 2`,type:_.String},L5HfrTRYz:{defaultValue:``,title:`Metric 3`,type:_.String},a4kig8uxX:{defaultValue:``,title:`Industry`,type:_.String},xV_X_XYA4:{title:`Image 1`,type:_.ResponsiveImage},WZy9FFTA4:{title:`Image 2`,type:_.ResponsiveImage},Tlat__bwA:{title:`Image 3`,type:_.ResponsiveImage},j5ItudEGG:{defaultValue:``,title:`Problem`,type:_.RichText},vQgcU17YJ:{defaultValue:``,title:`What we did`,type:_.RichText},iEvMQM05d:{defaultValue:``,title:`Outcome`,type:_.RichText},createdAt:{title:`Created`,type:_.Date},updatedAt:{title:`Updated`,type:_.Date},previousItemId:{dataIdentifier:`local-module:collection/Y2vUqnh7n:default`,title:`Previous`,type:_.CollectionReference},nextItemId:{dataIdentifier:`local-module:collection/Y2vUqnh7n:default`,title:`Next`,type:_.CollectionReference}}),on={},sn={async getSlugByRecordId(e,t){let[n]=await an.query({from:{data:$,type:`Collection`},limit:{type:`LiteralValue`,value:1},select:[{name:`x0q3nTVr0`,type:`Identifier`}],where:{left:{name:`id`,type:`Identifier`},operator:`==`,right:{type:`LiteralValue`,value:e},type:`BinaryOperation`}},t);return n?.x0q3nTVr0},async getRecordIdBySlug(e,t){let[n]=await an.query({from:{data:$,type:`Collection`},limit:{type:`LiteralValue`,value:1},select:[{name:`id`,type:`Identifier`}],where:{left:{name:`x0q3nTVr0`,type:`Identifier`},operator:`==`,right:{type:`LiteralValue`,value:e},type:`BinaryOperation`}},t);return n?.id},getContentLocaleIdByRecordId(e,t){}},cn={exports:{default:{type:`data`,name:`data`,annotations:{framerSlug:`x0q3nTVr0`,framerRecordIdKey:`id`,framerCollectionUtils:`1`,framerCollectionId:`Y2vUqnh7n`,framerData:`true`,framerAutoSizeImages:`true`,framerColorSyntax:`false`,framerEnumToDisplayNameUtils:`2`,framerContractVersion:`1`}},utils:{type:`variable`,annotations:{framerContractVersion:`1`}},enumToDisplayNameFunctions:{type:`variable`,annotations:{framerContractVersion:`1`}},__FramerMetadata__:{type:`variable`}}}})))()}export{sn as a,y as c,ln as i,b as l,cn as n,x as o,on as r,C as s,$ as t};
//# sourceMappingURL=shared-lib.TnVuXnne.mjs.map