// Made by tools/device_view.ts from T3 Code's 3D device views (MIT, see T3-LICENSE) and three.js 0.180 (MIT, Copyright 2010-2025 Three.js Authors). Do not edit.
var XY="180";var HY=0,C$=1,UY=2;var _$=1,KY=2,F9=3,u9=0,f8=1,J9=2,c9=0,y6=1,I$=2,P$=3,w$=4,GY=5,nJ=100,EY=101,NY=102,qY=103,OY=104,FY=200,RY=201,MY=202,kY=203,DY=204,LY=205,zY=206,VY=207,BY=208,CY=209,_Y=210,IY=211,PY=212,wY=213,TY=214,m7=0,d7=1,u7=2,v6=3,c7=4,n7=5,s7=6,o7=7,AY=0,SY=1,jY=2,T9=0,yY=1,vY=2,bY=3,fY=4,hY=5,xY=6,gY=7;var sJ=301,NJ=302,i7=303,a7=304,b6=306,oJ=1000,r7=1001,t7=1002,A9=1003,e7=1004;var qJ=1005;var j8=1006,iJ=1007;var S9=1008;var n9=1009,pY=1010,lY=1011,f6=1012,T$=1013,aJ=1014,s9=1015,h6=1016,A$=1017,S$=1018,rJ=1020,mY=35902,dY=35899,uY=1021,cY=1022,R9=1023,JQ=1026,x6=1027,nY=1028,j$=1029,sY=1030,y$=1031;var v$=1033,QQ=33776,$Q=33777,ZQ=33778,WQ=33779,b$=35840,f$=35841,h$=35842,x$=35843,g$=36196,p$=37492,l$=37496,m$=37808,d$=37809,u$=37810,c$=37811,n$=37812,s$=37813,o$=37814,i$=37815,a$=37816,r$=37817,t$=37818,e$=37819,JZ=37820,QZ=37821,$Z=36492,ZZ=36494,WZ=36495,YZ=36283,XZ=36284,HZ=36285,UZ=36286;var KZ=2300,YQ=2301;var GZ=0,g6=1,tJ=2;var oY=3201;var iY=0,aY=1,OJ="",l8="srgb",h8="srgb-linear",EZ="linear",N8="srgb";var rY=512,tY=513,eY=514,NZ=515,JX=516,QX=517,$X=518,ZX=519;var qZ="300 es",OZ=2000;class o9{addEventListener(J,Q){if(this._listeners===void 0)this._listeners={};let $=this._listeners;if($[J]===void 0)$[J]=[];if($[J].indexOf(Q)===-1)$[J].push(Q)}hasEventListener(J,Q){let $=this._listeners;if($===void 0)return!1;return $[J]!==void 0&&$[J].indexOf(Q)!==-1}removeEventListener(J,Q){let $=this._listeners;if($===void 0)return;let Z=$[J];if(Z!==void 0){let W=Z.indexOf(Q);if(W!==-1)Z.splice(W,1)}}dispatchEvent(J){let Q=this._listeners;if(Q===void 0)return;let $=Q[J.type];if($!==void 0){J.target=this;let Z=$.slice(0);for(let W=0,Y=Z.length;W<Y;W++)Z[W].call(this,J);J.target=null}}}var T8=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],kW=1234567,I6=Math.PI/180,KJ=180/Math.PI;function e8(){let J=Math.random()*4294967295|0,Q=Math.random()*4294967295|0,$=Math.random()*4294967295|0,Z=Math.random()*4294967295|0;return(T8[J&255]+T8[J>>8&255]+T8[J>>16&255]+T8[J>>24&255]+"-"+T8[Q&255]+T8[Q>>8&255]+"-"+T8[Q>>16&15|64]+T8[Q>>24&255]+"-"+T8[$&63|128]+T8[$>>8&255]+"-"+T8[$>>16&255]+T8[$>>24&255]+T8[Z&255]+T8[Z>>8&255]+T8[Z>>16&255]+T8[Z>>24&255]).toLowerCase()}function a0(J,Q,$){return Math.max(Q,Math.min($,J))}function FZ(J,Q){return(J%Q+Q)%Q}function $U(J,Q,$,Z,W){return Z+(J-Q)*(W-Z)/($-Q)}function ZU(J,Q,$){if(J!==Q)return($-J)/(Q-J);else return 0}function P6(J,Q,$){return(1-$)*J+$*Q}function WU(J,Q,$,Z){return P6(J,Q,1-Math.exp(-$*Z))}function YU(J,Q=1){return Q-Math.abs(FZ(J,Q*2)-Q)}function XU(J,Q,$){if(J<=Q)return 0;if(J>=$)return 1;return J=(J-Q)/($-Q),J*J*(3-2*J)}function HU(J,Q,$){if(J<=Q)return 0;if(J>=$)return 1;return J=(J-Q)/($-Q),J*J*J*(J*(J*6-15)+10)}function UU(J,Q){return J+Math.floor(Math.random()*(Q-J+1))}function KU(J,Q){return J+Math.random()*(Q-J)}function GU(J){return J*(0.5-Math.random())}function EU(J){if(J!==void 0)kW=J;let Q=kW+=1831565813;return Q=Math.imul(Q^Q>>>15,Q|1),Q^=Q+Math.imul(Q^Q>>>7,Q|61),((Q^Q>>>14)>>>0)/4294967296}function NU(J){return J*I6}function qU(J){return J*KJ}function OU(J){return(J&J-1)===0&&J!==0}function FU(J){return Math.pow(2,Math.ceil(Math.log(J)/Math.LN2))}function RU(J){return Math.pow(2,Math.floor(Math.log(J)/Math.LN2))}function MU(J,Q,$,Z,W){let{cos:Y,sin:X}=Math,H=Y($/2),U=X($/2),K=Y((Q+Z)/2),G=X((Q+Z)/2),E=Y((Q-Z)/2),N=X((Q-Z)/2),F=Y((Z-Q)/2),M=X((Z-Q)/2);switch(W){case"XYX":J.set(H*G,U*E,U*N,H*K);break;case"YZY":J.set(U*N,H*G,U*E,H*K);break;case"ZXZ":J.set(U*E,U*N,H*G,H*K);break;case"XZX":J.set(H*G,U*M,U*F,H*K);break;case"YXY":J.set(U*F,H*G,U*M,H*K);break;case"ZYZ":J.set(U*M,U*F,H*G,H*K);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+W)}}function U9(J,Q){switch(Q.constructor){case Float32Array:return J;case Uint32Array:return J/4294967295;case Uint16Array:return J/65535;case Uint8Array:return J/255;case Int32Array:return Math.max(J/2147483647,-1);case Int16Array:return Math.max(J/32767,-1);case Int8Array:return Math.max(J/127,-1);default:throw Error("Invalid component type.")}}function W8(J,Q){switch(Q.constructor){case Float32Array:return J;case Uint32Array:return Math.round(J*4294967295);case Uint16Array:return Math.round(J*65535);case Uint8Array:return Math.round(J*255);case Int32Array:return Math.round(J*2147483647);case Int16Array:return Math.round(J*32767);case Int8Array:return Math.round(J*127);default:throw Error("Invalid component type.")}}var RZ={DEG2RAD:I6,RAD2DEG:KJ,generateUUID:e8,clamp:a0,euclideanModulo:FZ,mapLinear:$U,inverseLerp:ZU,lerp:P6,damp:WU,pingpong:YU,smoothstep:XU,smootherstep:HU,randInt:UU,randFloat:KU,randFloatSpread:GU,seededRandom:EU,degToRad:NU,radToDeg:qU,isPowerOfTwo:OU,ceilPowerOfTwo:FU,floorPowerOfTwo:RU,setQuaternionFromProperEuler:MU,normalize:W8,denormalize:U9};class K0{constructor(J=0,Q=0){K0.prototype.isVector2=!0,this.x=J,this.y=Q}get width(){return this.x}set width(J){this.x=J}get height(){return this.y}set height(J){this.y=J}set(J,Q){return this.x=J,this.y=Q,this}setScalar(J){return this.x=J,this.y=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;default:throw Error("index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;default:throw Error("index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y)}copy(J){return this.x=J.x,this.y=J.y,this}add(J){return this.x+=J.x,this.y+=J.y,this}addScalar(J){return this.x+=J,this.y+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this}subScalar(J){return this.x-=J,this.y-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this}multiply(J){return this.x*=J.x,this.y*=J.y,this}multiplyScalar(J){return this.x*=J,this.y*=J,this}divide(J){return this.x/=J.x,this.y/=J.y,this}divideScalar(J){return this.multiplyScalar(1/J)}applyMatrix3(J){let Q=this.x,$=this.y,Z=J.elements;return this.x=Z[0]*Q+Z[3]*$+Z[6],this.y=Z[1]*Q+Z[4]*$+Z[7],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this}clamp(J,Q){return this.x=a0(this.x,J.x,Q.x),this.y=a0(this.y,J.y,Q.y),this}clampScalar(J,Q){return this.x=a0(this.x,J,Q),this.y=a0(this.y,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(a0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(J){return this.x*J.x+this.y*J.y}cross(J){return this.x*J.y-this.y*J.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(a0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y;return Q*Q+$*$}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this}equals(J){return J.x===this.x&&J.y===this.y}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this}rotateAround(J,Q){let $=Math.cos(Q),Z=Math.sin(Q),W=this.x-J.x,Y=this.y-J.y;return this.x=W*$-Y*Z+J.x,this.y=W*Z+Y*$+J.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class J8{constructor(J=0,Q=0,$=0,Z=1){this.isQuaternion=!0,this._x=J,this._y=Q,this._z=$,this._w=Z}static slerpFlat(J,Q,$,Z,W,Y,X){let H=$[Z+0],U=$[Z+1],K=$[Z+2],G=$[Z+3],E=W[Y+0],N=W[Y+1],F=W[Y+2],M=W[Y+3];if(X===0){J[Q+0]=H,J[Q+1]=U,J[Q+2]=K,J[Q+3]=G;return}if(X===1){J[Q+0]=E,J[Q+1]=N,J[Q+2]=F,J[Q+3]=M;return}if(G!==M||H!==E||U!==N||K!==F){let R=1-X,O=H*E+U*N+K*F+G*M,q=O>=0?1:-1,C=1-O*O;if(C>Number.EPSILON){let z=Math.sqrt(C),S=Math.atan2(z,O*q);R=Math.sin(R*S)/z,X=Math.sin(X*S)/z}let k=X*q;if(H=H*R+E*k,U=U*R+N*k,K=K*R+F*k,G=G*R+M*k,R===1-X){let z=1/Math.sqrt(H*H+U*U+K*K+G*G);H*=z,U*=z,K*=z,G*=z}}J[Q]=H,J[Q+1]=U,J[Q+2]=K,J[Q+3]=G}static multiplyQuaternionsFlat(J,Q,$,Z,W,Y){let X=$[Z],H=$[Z+1],U=$[Z+2],K=$[Z+3],G=W[Y],E=W[Y+1],N=W[Y+2],F=W[Y+3];return J[Q]=X*F+K*G+H*N-U*E,J[Q+1]=H*F+K*E+U*G-X*N,J[Q+2]=U*F+K*N+X*E-H*G,J[Q+3]=K*F-X*G-H*E-U*N,J}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get w(){return this._w}set w(J){this._w=J,this._onChangeCallback()}set(J,Q,$,Z){return this._x=J,this._y=Q,this._z=$,this._w=Z,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(J){return this._x=J.x,this._y=J.y,this._z=J.z,this._w=J.w,this._onChangeCallback(),this}setFromEuler(J,Q=!0){let{_x:$,_y:Z,_z:W,_order:Y}=J,X=Math.cos,H=Math.sin,U=X($/2),K=X(Z/2),G=X(W/2),E=H($/2),N=H(Z/2),F=H(W/2);switch(Y){case"XYZ":this._x=E*K*G+U*N*F,this._y=U*N*G-E*K*F,this._z=U*K*F+E*N*G,this._w=U*K*G-E*N*F;break;case"YXZ":this._x=E*K*G+U*N*F,this._y=U*N*G-E*K*F,this._z=U*K*F-E*N*G,this._w=U*K*G+E*N*F;break;case"ZXY":this._x=E*K*G-U*N*F,this._y=U*N*G+E*K*F,this._z=U*K*F+E*N*G,this._w=U*K*G-E*N*F;break;case"ZYX":this._x=E*K*G-U*N*F,this._y=U*N*G+E*K*F,this._z=U*K*F-E*N*G,this._w=U*K*G+E*N*F;break;case"YZX":this._x=E*K*G+U*N*F,this._y=U*N*G+E*K*F,this._z=U*K*F-E*N*G,this._w=U*K*G-E*N*F;break;case"XZY":this._x=E*K*G-U*N*F,this._y=U*N*G-E*K*F,this._z=U*K*F+E*N*G,this._w=U*K*G+E*N*F;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+Y)}if(Q===!0)this._onChangeCallback();return this}setFromAxisAngle(J,Q){let $=Q/2,Z=Math.sin($);return this._x=J.x*Z,this._y=J.y*Z,this._z=J.z*Z,this._w=Math.cos($),this._onChangeCallback(),this}setFromRotationMatrix(J){let Q=J.elements,$=Q[0],Z=Q[4],W=Q[8],Y=Q[1],X=Q[5],H=Q[9],U=Q[2],K=Q[6],G=Q[10],E=$+X+G;if(E>0){let N=0.5/Math.sqrt(E+1);this._w=0.25/N,this._x=(K-H)*N,this._y=(W-U)*N,this._z=(Y-Z)*N}else if($>X&&$>G){let N=2*Math.sqrt(1+$-X-G);this._w=(K-H)/N,this._x=0.25*N,this._y=(Z+Y)/N,this._z=(W+U)/N}else if(X>G){let N=2*Math.sqrt(1+X-$-G);this._w=(W-U)/N,this._x=(Z+Y)/N,this._y=0.25*N,this._z=(H+K)/N}else{let N=2*Math.sqrt(1+G-$-X);this._w=(Y-Z)/N,this._x=(W+U)/N,this._y=(H+K)/N,this._z=0.25*N}return this._onChangeCallback(),this}setFromUnitVectors(J,Q){let $=J.dot(Q)+1;if($<0.00000001)if($=0,Math.abs(J.x)>Math.abs(J.z))this._x=-J.y,this._y=J.x,this._z=0,this._w=$;else this._x=0,this._y=-J.z,this._z=J.y,this._w=$;else this._x=J.y*Q.z-J.z*Q.y,this._y=J.z*Q.x-J.x*Q.z,this._z=J.x*Q.y-J.y*Q.x,this._w=$;return this.normalize()}angleTo(J){return 2*Math.acos(Math.abs(a0(this.dot(J),-1,1)))}rotateTowards(J,Q){let $=this.angleTo(J);if($===0)return this;let Z=Math.min(1,Q/$);return this.slerp(J,Z),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(J){return this._x*J._x+this._y*J._y+this._z*J._z+this._w*J._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let J=this.length();if(J===0)this._x=0,this._y=0,this._z=0,this._w=1;else J=1/J,this._x=this._x*J,this._y=this._y*J,this._z=this._z*J,this._w=this._w*J;return this._onChangeCallback(),this}multiply(J){return this.multiplyQuaternions(this,J)}premultiply(J){return this.multiplyQuaternions(J,this)}multiplyQuaternions(J,Q){let{_x:$,_y:Z,_z:W,_w:Y}=J,X=Q._x,H=Q._y,U=Q._z,K=Q._w;return this._x=$*K+Y*X+Z*U-W*H,this._y=Z*K+Y*H+W*X-$*U,this._z=W*K+Y*U+$*H-Z*X,this._w=Y*K-$*X-Z*H-W*U,this._onChangeCallback(),this}slerp(J,Q){if(Q===0)return this;if(Q===1)return this.copy(J);let $=this._x,Z=this._y,W=this._z,Y=this._w,X=Y*J._w+$*J._x+Z*J._y+W*J._z;if(X<0)this._w=-J._w,this._x=-J._x,this._y=-J._y,this._z=-J._z,X=-X;else this.copy(J);if(X>=1)return this._w=Y,this._x=$,this._y=Z,this._z=W,this;let H=1-X*X;if(H<=Number.EPSILON){let N=1-Q;return this._w=N*Y+Q*this._w,this._x=N*$+Q*this._x,this._y=N*Z+Q*this._y,this._z=N*W+Q*this._z,this.normalize(),this}let U=Math.sqrt(H),K=Math.atan2(U,X),G=Math.sin((1-Q)*K)/U,E=Math.sin(Q*K)/U;return this._w=Y*G+this._w*E,this._x=$*G+this._x*E,this._y=Z*G+this._y*E,this._z=W*G+this._z*E,this._onChangeCallback(),this}slerpQuaternions(J,Q,$){return this.copy(J).slerp(Q,$)}random(){let J=2*Math.PI*Math.random(),Q=2*Math.PI*Math.random(),$=Math.random(),Z=Math.sqrt(1-$),W=Math.sqrt($);return this.set(Z*Math.sin(J),Z*Math.cos(J),W*Math.sin(Q),W*Math.cos(Q))}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._w===this._w}fromArray(J,Q=0){return this._x=J[Q],this._y=J[Q+1],this._z=J[Q+2],this._w=J[Q+3],this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._w,J}fromBufferAttribute(J,Q){return this._x=J.getX(Q),this._y=J.getY(Q),this._z=J.getZ(Q),this._w=J.getW(Q),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class T{constructor(J=0,Q=0,$=0){T.prototype.isVector3=!0,this.x=J,this.y=Q,this.z=$}set(J,Q,$){if($===void 0)$=this.z;return this.x=J,this.y=Q,this.z=$,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;default:throw Error("index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error("index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this}multiplyVectors(J,Q){return this.x=J.x*Q.x,this.y=J.y*Q.y,this.z=J.z*Q.z,this}applyEuler(J){return this.applyQuaternion(DW.setFromEuler(J))}applyAxisAngle(J,Q){return this.applyQuaternion(DW.setFromAxisAngle(J,Q))}applyMatrix3(J){let Q=this.x,$=this.y,Z=this.z,W=J.elements;return this.x=W[0]*Q+W[3]*$+W[6]*Z,this.y=W[1]*Q+W[4]*$+W[7]*Z,this.z=W[2]*Q+W[5]*$+W[8]*Z,this}applyNormalMatrix(J){return this.applyMatrix3(J).normalize()}applyMatrix4(J){let Q=this.x,$=this.y,Z=this.z,W=J.elements,Y=1/(W[3]*Q+W[7]*$+W[11]*Z+W[15]);return this.x=(W[0]*Q+W[4]*$+W[8]*Z+W[12])*Y,this.y=(W[1]*Q+W[5]*$+W[9]*Z+W[13])*Y,this.z=(W[2]*Q+W[6]*$+W[10]*Z+W[14])*Y,this}applyQuaternion(J){let Q=this.x,$=this.y,Z=this.z,W=J.x,Y=J.y,X=J.z,H=J.w,U=2*(Y*Z-X*$),K=2*(X*Q-W*Z),G=2*(W*$-Y*Q);return this.x=Q+H*U+Y*G-X*K,this.y=$+H*K+X*U-W*G,this.z=Z+H*G+W*K-Y*U,this}project(J){return this.applyMatrix4(J.matrixWorldInverse).applyMatrix4(J.projectionMatrix)}unproject(J){return this.applyMatrix4(J.projectionMatrixInverse).applyMatrix4(J.matrixWorld)}transformDirection(J){let Q=this.x,$=this.y,Z=this.z,W=J.elements;return this.x=W[0]*Q+W[4]*$+W[8]*Z,this.y=W[1]*Q+W[5]*$+W[9]*Z,this.z=W[2]*Q+W[6]*$+W[10]*Z,this.normalize()}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this}divideScalar(J){return this.multiplyScalar(1/J)}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this}clamp(J,Q){return this.x=a0(this.x,J.x,Q.x),this.y=a0(this.y,J.y,Q.y),this.z=a0(this.z,J.z,Q.z),this}clampScalar(J,Q){return this.x=a0(this.x,J,Q),this.y=a0(this.y,J,Q),this.z=a0(this.z,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(a0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this}cross(J){return this.crossVectors(this,J)}crossVectors(J,Q){let{x:$,y:Z,z:W}=J,Y=Q.x,X=Q.y,H=Q.z;return this.x=Z*H-W*X,this.y=W*Y-$*H,this.z=$*X-Z*Y,this}projectOnVector(J){let Q=J.lengthSq();if(Q===0)return this.set(0,0,0);let $=J.dot(this)/Q;return this.copy(J).multiplyScalar($)}projectOnPlane(J){return dQ.copy(this).projectOnVector(J),this.sub(dQ)}reflect(J){return this.sub(dQ.copy(J).multiplyScalar(2*this.dot(J)))}angleTo(J){let Q=Math.sqrt(this.lengthSq()*J.lengthSq());if(Q===0)return Math.PI/2;let $=this.dot(J)/Q;return Math.acos(a0($,-1,1))}distanceTo(J){return Math.sqrt(this.distanceToSquared(J))}distanceToSquared(J){let Q=this.x-J.x,$=this.y-J.y,Z=this.z-J.z;return Q*Q+$*$+Z*Z}manhattanDistanceTo(J){return Math.abs(this.x-J.x)+Math.abs(this.y-J.y)+Math.abs(this.z-J.z)}setFromSpherical(J){return this.setFromSphericalCoords(J.radius,J.phi,J.theta)}setFromSphericalCoords(J,Q,$){let Z=Math.sin(Q)*J;return this.x=Z*Math.sin($),this.y=Math.cos(Q)*J,this.z=Z*Math.cos($),this}setFromCylindrical(J){return this.setFromCylindricalCoords(J.radius,J.theta,J.y)}setFromCylindricalCoords(J,Q,$){return this.x=J*Math.sin(Q),this.y=$,this.z=J*Math.cos(Q),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this}setFromMatrixScale(J){let Q=this.setFromMatrixColumn(J,0).length(),$=this.setFromMatrixColumn(J,1).length(),Z=this.setFromMatrixColumn(J,2).length();return this.x=Q,this.y=$,this.z=Z,this}setFromMatrixColumn(J,Q){return this.fromArray(J.elements,Q*4)}setFromMatrix3Column(J,Q){return this.fromArray(J.elements,Q*3)}setFromEuler(J){return this.x=J._x,this.y=J._y,this.z=J._z,this}setFromColor(J){return this.x=J.r,this.y=J.g,this.z=J.b,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let J=Math.random()*Math.PI*2,Q=Math.random()*2-1,$=Math.sqrt(1-Q*Q);return this.x=$*Math.cos(J),this.y=Q,this.z=$*Math.sin(J),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var dQ=new T,DW=new J8;class s0{constructor(J,Q,$,Z,W,Y,X,H,U){if(s0.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],J!==void 0)this.set(J,Q,$,Z,W,Y,X,H,U)}set(J,Q,$,Z,W,Y,X,H,U){let K=this.elements;return K[0]=J,K[1]=Z,K[2]=X,K[3]=Q,K[4]=W,K[5]=H,K[6]=$,K[7]=Y,K[8]=U,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],this}extractBasis(J,Q,$){return J.setFromMatrix3Column(this,0),Q.setFromMatrix3Column(this,1),$.setFromMatrix3Column(this,2),this}setFromMatrix4(J){let Q=J.elements;return this.set(Q[0],Q[4],Q[8],Q[1],Q[5],Q[9],Q[2],Q[6],Q[10]),this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,Z=Q.elements,W=this.elements,Y=$[0],X=$[3],H=$[6],U=$[1],K=$[4],G=$[7],E=$[2],N=$[5],F=$[8],M=Z[0],R=Z[3],O=Z[6],q=Z[1],C=Z[4],k=Z[7],z=Z[2],S=Z[5],I=Z[8];return W[0]=Y*M+X*q+H*z,W[3]=Y*R+X*C+H*S,W[6]=Y*O+X*k+H*I,W[1]=U*M+K*q+G*z,W[4]=U*R+K*C+G*S,W[7]=U*O+K*k+G*I,W[2]=E*M+N*q+F*z,W[5]=E*R+N*C+F*S,W[8]=E*O+N*k+F*I,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[3]*=J,Q[6]*=J,Q[1]*=J,Q[4]*=J,Q[7]*=J,Q[2]*=J,Q[5]*=J,Q[8]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],W=J[3],Y=J[4],X=J[5],H=J[6],U=J[7],K=J[8];return Q*Y*K-Q*X*U-$*W*K+$*X*H+Z*W*U-Z*Y*H}invert(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],W=J[3],Y=J[4],X=J[5],H=J[6],U=J[7],K=J[8],G=K*Y-X*U,E=X*H-K*W,N=U*W-Y*H,F=Q*G+$*E+Z*N;if(F===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/F;return J[0]=G*M,J[1]=(Z*U-K*$)*M,J[2]=(X*$-Z*Y)*M,J[3]=E*M,J[4]=(K*Q-Z*H)*M,J[5]=(Z*W-X*Q)*M,J[6]=N*M,J[7]=($*H-U*Q)*M,J[8]=(Y*Q-$*W)*M,this}transpose(){let J,Q=this.elements;return J=Q[1],Q[1]=Q[3],Q[3]=J,J=Q[2],Q[2]=Q[6],Q[6]=J,J=Q[5],Q[5]=Q[7],Q[7]=J,this}getNormalMatrix(J){return this.setFromMatrix4(J).invert().transpose()}transposeIntoArray(J){let Q=this.elements;return J[0]=Q[0],J[1]=Q[3],J[2]=Q[6],J[3]=Q[1],J[4]=Q[4],J[5]=Q[7],J[6]=Q[2],J[7]=Q[5],J[8]=Q[8],this}setUvTransform(J,Q,$,Z,W,Y,X){let H=Math.cos(W),U=Math.sin(W);return this.set($*H,$*U,-$*(H*Y+U*X)+Y+J,-Z*U,Z*H,-Z*(-U*Y+H*X)+X+Q,0,0,1),this}scale(J,Q){return this.premultiply(uQ.makeScale(J,Q)),this}rotate(J){return this.premultiply(uQ.makeRotation(-J)),this}translate(J,Q){return this.premultiply(uQ.makeTranslation(J,Q)),this}makeTranslation(J,Q){if(J.isVector2)this.set(1,0,J.x,0,1,J.y,0,0,1);else this.set(1,0,J,0,1,Q,0,0,1);return this}makeRotation(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,$,Q,0,0,0,1),this}makeScale(J,Q){return this.set(J,0,0,0,Q,0,0,0,1),this}equals(J){let Q=this.elements,$=J.elements;for(let Z=0;Z<9;Z++)if(Q[Z]!==$[Z])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<9;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J}clone(){return new this.constructor().fromArray(this.elements)}}var uQ=new s0;function MZ(J){for(let Q=J.length-1;Q>=0;--Q)if(J[Q]>=65535)return!0;return!1}function dJ(J){return document.createElementNS("http://www.w3.org/1999/xhtml",J)}function WX(){let J=dJ("canvas");return J.style.display="block",J}var LW={};function uJ(J){if(J in LW)return;LW[J]=!0,console.warn(J)}function YX(J,Q,$){return new Promise(function(Z,W){function Y(){switch(J.clientWaitSync(Q,J.SYNC_FLUSH_COMMANDS_BIT,0)){case J.WAIT_FAILED:W();break;case J.TIMEOUT_EXPIRED:setTimeout(Y,$);break;default:Z()}}setTimeout(Y,$)})}var zW=new s0().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),VW=new s0().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function kU(){let J={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(W,Y,X){if(this.enabled===!1||Y===X||!Y||!X)return W;if(this.spaces[Y].transfer==="srgb")W.r=I9(W.r),W.g=I9(W.g),W.b=I9(W.b);if(this.spaces[Y].primaries!==this.spaces[X].primaries)W.applyMatrix3(this.spaces[Y].toXYZ),W.applyMatrix3(this.spaces[X].fromXYZ);if(this.spaces[X].transfer==="srgb")W.r=mJ(W.r),W.g=mJ(W.g),W.b=mJ(W.b);return W},workingToColorSpace:function(W,Y){return this.convert(W,this.workingColorSpace,Y)},colorSpaceToWorking:function(W,Y){return this.convert(W,Y,this.workingColorSpace)},getPrimaries:function(W){return this.spaces[W].primaries},getTransfer:function(W){if(W==="")return"linear";return this.spaces[W].transfer},getToneMappingMode:function(W){return this.spaces[W].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(W,Y=this.workingColorSpace){return W.fromArray(this.spaces[Y].luminanceCoefficients)},define:function(W){Object.assign(this.spaces,W)},_getMatrix:function(W,Y,X){return W.copy(this.spaces[Y].toXYZ).multiply(this.spaces[X].fromXYZ)},_getDrawingBufferColorSpace:function(W){return this.spaces[W].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(W=this.workingColorSpace){return this.spaces[W].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(W,Y){return uJ("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),J.workingToColorSpace(W,Y)},toWorkingColorSpace:function(W,Y){return uJ("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),J.colorSpaceToWorking(W,Y)}},Q=[0.64,0.33,0.3,0.6,0.15,0.06],$=[0.2126,0.7152,0.0722],Z=[0.3127,0.329];return J.define({["srgb-linear"]:{primaries:Q,whitePoint:Z,transfer:"linear",toXYZ:zW,fromXYZ:VW,luminanceCoefficients:$,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:Q,whitePoint:Z,transfer:"srgb",toXYZ:zW,fromXYZ:VW,luminanceCoefficients:$,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),J}var e0=kU();function I9(J){return J<0.04045?J*0.0773993808:Math.pow(J*0.9478672986+0.0521327014,2.4)}function mJ(J){return J<0.0031308?J*12.92:1.055*Math.pow(J,0.41666)-0.055}var wJ;class kZ{static getDataURL(J,Q="image/png"){if(/^data:/i.test(J.src))return J.src;if(typeof HTMLCanvasElement>"u")return J.src;let $;if(J instanceof HTMLCanvasElement)$=J;else{if(wJ===void 0)wJ=dJ("canvas");wJ.width=J.width,wJ.height=J.height;let Z=wJ.getContext("2d");if(J instanceof ImageData)Z.putImageData(J,0,0);else Z.drawImage(J,0,0,J.width,J.height);$=wJ}return $.toDataURL(Q)}static sRGBToLinear(J){if(typeof HTMLImageElement<"u"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&J instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&J instanceof ImageBitmap){let Q=dJ("canvas");Q.width=J.width,Q.height=J.height;let $=Q.getContext("2d");$.drawImage(J,0,0,J.width,J.height);let Z=$.getImageData(0,0,J.width,J.height),W=Z.data;for(let Y=0;Y<W.length;Y++)W[Y]=I9(W[Y]/255)*255;return $.putImageData(Z,0,0),Q}else if(J.data){let Q=J.data.slice(0);for(let $=0;$<Q.length;$++)if(Q instanceof Uint8Array||Q instanceof Uint8ClampedArray)Q[$]=Math.floor(I9(Q[$]/255)*255);else Q[$]=I9(Q[$]);return{data:Q,width:J.width,height:J.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),J}}var DU=0;class p6{constructor(J=null){this.isSource=!0,Object.defineProperty(this,"id",{value:DU++}),this.uuid=e8(),this.data=J,this.dataReady=!0,this.version=0}getSize(J){let Q=this.data;if(typeof HTMLVideoElement<"u"&&Q instanceof HTMLVideoElement)J.set(Q.videoWidth,Q.videoHeight,0);else if(Q instanceof VideoFrame)J.set(Q.displayHeight,Q.displayWidth,0);else if(Q!==null)J.set(Q.width,Q.height,Q.depth||0);else J.set(0,0,0);return J}set needsUpdate(J){if(J===!0)this.version++}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.images[this.uuid]!==void 0)return J.images[this.uuid];let $={uuid:this.uuid,url:""},Z=this.data;if(Z!==null){let W;if(Array.isArray(Z)){W=[];for(let Y=0,X=Z.length;Y<X;Y++)if(Z[Y].isDataTexture)W.push(cQ(Z[Y].image));else W.push(cQ(Z[Y]))}else W=cQ(Z);$.url=W}if(!Q)J.images[this.uuid]=$;return $}}function cQ(J){if(typeof HTMLImageElement<"u"&&J instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&J instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&J instanceof ImageBitmap)return kZ.getDataURL(J);else if(J.data)return{data:Array.from(J.data),width:J.width,height:J.height,type:J.data.constructor.name};else return console.warn("THREE.Texture: Unable to serialize Texture."),{}}var LU=0,nQ=new T;class k8 extends o9{constructor(J=k8.DEFAULT_IMAGE,Q=k8.DEFAULT_MAPPING,$=1001,Z=1001,W=1006,Y=1008,X=1023,H=1009,U=k8.DEFAULT_ANISOTROPY,K=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:LU++}),this.uuid=e8(),this.name="",this.source=new p6(J),this.mipmaps=[],this.mapping=Q,this.channel=0,this.wrapS=$,this.wrapT=Z,this.magFilter=W,this.minFilter=Y,this.anisotropy=U,this.format=X,this.internalFormat=null,this.type=H,this.offset=new K0(0,0),this.repeat=new K0(1,1),this.center=new K0(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new s0,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=K,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=J&&J.depth&&J.depth>1?!0:!1,this.pmremVersion=0}get width(){return this.source.getSize(nQ).x}get height(){return this.source.getSize(nQ).y}get depth(){return this.source.getSize(nQ).z}get image(){return this.source.data}set image(J=null){this.source.data=J}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(J){return this.name=J.name,this.source=J.source,this.mipmaps=J.mipmaps.slice(0),this.mapping=J.mapping,this.channel=J.channel,this.wrapS=J.wrapS,this.wrapT=J.wrapT,this.magFilter=J.magFilter,this.minFilter=J.minFilter,this.anisotropy=J.anisotropy,this.format=J.format,this.internalFormat=J.internalFormat,this.type=J.type,this.offset.copy(J.offset),this.repeat.copy(J.repeat),this.center.copy(J.center),this.rotation=J.rotation,this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrix.copy(J.matrix),this.generateMipmaps=J.generateMipmaps,this.premultiplyAlpha=J.premultiplyAlpha,this.flipY=J.flipY,this.unpackAlignment=J.unpackAlignment,this.colorSpace=J.colorSpace,this.renderTarget=J.renderTarget,this.isRenderTargetTexture=J.isRenderTargetTexture,this.isArrayTexture=J.isArrayTexture,this.userData=JSON.parse(JSON.stringify(J.userData)),this.needsUpdate=!0,this}setValues(J){for(let Q in J){let $=J[Q];if($===void 0){console.warn(`THREE.Texture.setValues(): parameter '${Q}' has value of undefined.`);continue}let Z=this[Q];if(Z===void 0){console.warn(`THREE.Texture.setValues(): property '${Q}' does not exist.`);continue}if(Z&&$&&(Z.isVector2&&$.isVector2))Z.copy($);else if(Z&&$&&(Z.isVector3&&$.isVector3))Z.copy($);else if(Z&&$&&(Z.isMatrix3&&$.isMatrix3))Z.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(!Q&&J.textures[this.uuid]!==void 0)return J.textures[this.uuid];let $={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(J).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)$.userData=this.userData;if(!Q)J.textures[this.uuid]=$;return $}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(J){if(this.mapping!==300)return J;if(J.applyMatrix3(this.matrix),J.x<0||J.x>1)switch(this.wrapS){case 1000:J.x=J.x-Math.floor(J.x);break;case 1001:J.x=J.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.x)%2)===1)J.x=Math.ceil(J.x)-J.x;else J.x=J.x-Math.floor(J.x);break}if(J.y<0||J.y>1)switch(this.wrapT){case 1000:J.y=J.y-Math.floor(J.y);break;case 1001:J.y=J.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(J.y)%2)===1)J.y=Math.ceil(J.y)-J.y;else J.y=J.y-Math.floor(J.y);break}if(this.flipY)J.y=1-J.y;return J}set needsUpdate(J){if(J===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(J){if(J===!0)this.pmremVersion++}}k8.DEFAULT_IMAGE=null;k8.DEFAULT_MAPPING=300;k8.DEFAULT_ANISOTROPY=1;class $8{constructor(J=0,Q=0,$=0,Z=1){$8.prototype.isVector4=!0,this.x=J,this.y=Q,this.z=$,this.w=Z}get width(){return this.z}set width(J){this.z=J}get height(){return this.w}set height(J){this.w=J}set(J,Q,$,Z){return this.x=J,this.y=Q,this.z=$,this.w=Z,this}setScalar(J){return this.x=J,this.y=J,this.z=J,this.w=J,this}setX(J){return this.x=J,this}setY(J){return this.y=J,this}setZ(J){return this.z=J,this}setW(J){return this.w=J,this}setComponent(J,Q){switch(J){case 0:this.x=Q;break;case 1:this.y=Q;break;case 2:this.z=Q;break;case 3:this.w=Q;break;default:throw Error("index is out of range: "+J)}return this}getComponent(J){switch(J){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error("index is out of range: "+J)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(J){return this.x=J.x,this.y=J.y,this.z=J.z,this.w=J.w!==void 0?J.w:1,this}add(J){return this.x+=J.x,this.y+=J.y,this.z+=J.z,this.w+=J.w,this}addScalar(J){return this.x+=J,this.y+=J,this.z+=J,this.w+=J,this}addVectors(J,Q){return this.x=J.x+Q.x,this.y=J.y+Q.y,this.z=J.z+Q.z,this.w=J.w+Q.w,this}addScaledVector(J,Q){return this.x+=J.x*Q,this.y+=J.y*Q,this.z+=J.z*Q,this.w+=J.w*Q,this}sub(J){return this.x-=J.x,this.y-=J.y,this.z-=J.z,this.w-=J.w,this}subScalar(J){return this.x-=J,this.y-=J,this.z-=J,this.w-=J,this}subVectors(J,Q){return this.x=J.x-Q.x,this.y=J.y-Q.y,this.z=J.z-Q.z,this.w=J.w-Q.w,this}multiply(J){return this.x*=J.x,this.y*=J.y,this.z*=J.z,this.w*=J.w,this}multiplyScalar(J){return this.x*=J,this.y*=J,this.z*=J,this.w*=J,this}applyMatrix4(J){let Q=this.x,$=this.y,Z=this.z,W=this.w,Y=J.elements;return this.x=Y[0]*Q+Y[4]*$+Y[8]*Z+Y[12]*W,this.y=Y[1]*Q+Y[5]*$+Y[9]*Z+Y[13]*W,this.z=Y[2]*Q+Y[6]*$+Y[10]*Z+Y[14]*W,this.w=Y[3]*Q+Y[7]*$+Y[11]*Z+Y[15]*W,this}divide(J){return this.x/=J.x,this.y/=J.y,this.z/=J.z,this.w/=J.w,this}divideScalar(J){return this.multiplyScalar(1/J)}setAxisAngleFromQuaternion(J){this.w=2*Math.acos(J.w);let Q=Math.sqrt(1-J.w*J.w);if(Q<0.0001)this.x=1,this.y=0,this.z=0;else this.x=J.x/Q,this.y=J.y/Q,this.z=J.z/Q;return this}setAxisAngleFromRotationMatrix(J){let Q,$,Z,W,Y=0.01,X=0.1,H=J.elements,U=H[0],K=H[4],G=H[8],E=H[1],N=H[5],F=H[9],M=H[2],R=H[6],O=H[10];if(Math.abs(K-E)<0.01&&Math.abs(G-M)<0.01&&Math.abs(F-R)<0.01){if(Math.abs(K+E)<0.1&&Math.abs(G+M)<0.1&&Math.abs(F+R)<0.1&&Math.abs(U+N+O-3)<0.1)return this.set(1,0,0,0),this;Q=Math.PI;let C=(U+1)/2,k=(N+1)/2,z=(O+1)/2,S=(K+E)/4,I=(G+M)/4,w=(F+R)/4;if(C>k&&C>z)if(C<0.01)$=0,Z=0.707106781,W=0.707106781;else $=Math.sqrt(C),Z=S/$,W=I/$;else if(k>z)if(k<0.01)$=0.707106781,Z=0,W=0.707106781;else Z=Math.sqrt(k),$=S/Z,W=w/Z;else if(z<0.01)$=0.707106781,Z=0.707106781,W=0;else W=Math.sqrt(z),$=I/W,Z=w/W;return this.set($,Z,W,Q),this}let q=Math.sqrt((R-F)*(R-F)+(G-M)*(G-M)+(E-K)*(E-K));if(Math.abs(q)<0.001)q=1;return this.x=(R-F)/q,this.y=(G-M)/q,this.z=(E-K)/q,this.w=Math.acos((U+N+O-1)/2),this}setFromMatrixPosition(J){let Q=J.elements;return this.x=Q[12],this.y=Q[13],this.z=Q[14],this.w=Q[15],this}min(J){return this.x=Math.min(this.x,J.x),this.y=Math.min(this.y,J.y),this.z=Math.min(this.z,J.z),this.w=Math.min(this.w,J.w),this}max(J){return this.x=Math.max(this.x,J.x),this.y=Math.max(this.y,J.y),this.z=Math.max(this.z,J.z),this.w=Math.max(this.w,J.w),this}clamp(J,Q){return this.x=a0(this.x,J.x,Q.x),this.y=a0(this.y,J.y,Q.y),this.z=a0(this.z,J.z,Q.z),this.w=a0(this.w,J.w,Q.w),this}clampScalar(J,Q){return this.x=a0(this.x,J,Q),this.y=a0(this.y,J,Q),this.z=a0(this.z,J,Q),this.w=a0(this.w,J,Q),this}clampLength(J,Q){let $=this.length();return this.divideScalar($||1).multiplyScalar(a0($,J,Q))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(J){return this.x*J.x+this.y*J.y+this.z*J.z+this.w*J.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(J){return this.normalize().multiplyScalar(J)}lerp(J,Q){return this.x+=(J.x-this.x)*Q,this.y+=(J.y-this.y)*Q,this.z+=(J.z-this.z)*Q,this.w+=(J.w-this.w)*Q,this}lerpVectors(J,Q,$){return this.x=J.x+(Q.x-J.x)*$,this.y=J.y+(Q.y-J.y)*$,this.z=J.z+(Q.z-J.z)*$,this.w=J.w+(Q.w-J.w)*$,this}equals(J){return J.x===this.x&&J.y===this.y&&J.z===this.z&&J.w===this.w}fromArray(J,Q=0){return this.x=J[Q],this.y=J[Q+1],this.z=J[Q+2],this.w=J[Q+3],this}toArray(J=[],Q=0){return J[Q]=this.x,J[Q+1]=this.y,J[Q+2]=this.z,J[Q+3]=this.w,J}fromBufferAttribute(J,Q){return this.x=J.getX(Q),this.y=J.getY(Q),this.z=J.getZ(Q),this.w=J.getW(Q),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class DZ extends o9{constructor(J=1,Q=1,$={}){super();$=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},$),this.isRenderTarget=!0,this.width=J,this.height=Q,this.depth=$.depth,this.scissor=new $8(0,0,J,Q),this.scissorTest=!1,this.viewport=new $8(0,0,J,Q);let Z={width:J,height:Q,depth:$.depth},W=new k8(Z);this.textures=[];let Y=$.count;for(let X=0;X<Y;X++)this.textures[X]=W.clone(),this.textures[X].isRenderTargetTexture=!0,this.textures[X].renderTarget=this;this._setTextureOptions($),this.depthBuffer=$.depthBuffer,this.stencilBuffer=$.stencilBuffer,this.resolveDepthBuffer=$.resolveDepthBuffer,this.resolveStencilBuffer=$.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=$.depthTexture,this.samples=$.samples,this.multiview=$.multiview}_setTextureOptions(J={}){let Q={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(J.mapping!==void 0)Q.mapping=J.mapping;if(J.wrapS!==void 0)Q.wrapS=J.wrapS;if(J.wrapT!==void 0)Q.wrapT=J.wrapT;if(J.wrapR!==void 0)Q.wrapR=J.wrapR;if(J.magFilter!==void 0)Q.magFilter=J.magFilter;if(J.minFilter!==void 0)Q.minFilter=J.minFilter;if(J.format!==void 0)Q.format=J.format;if(J.type!==void 0)Q.type=J.type;if(J.anisotropy!==void 0)Q.anisotropy=J.anisotropy;if(J.colorSpace!==void 0)Q.colorSpace=J.colorSpace;if(J.flipY!==void 0)Q.flipY=J.flipY;if(J.generateMipmaps!==void 0)Q.generateMipmaps=J.generateMipmaps;if(J.internalFormat!==void 0)Q.internalFormat=J.internalFormat;for(let $=0;$<this.textures.length;$++)this.textures[$].setValues(Q)}get texture(){return this.textures[0]}set texture(J){this.textures[0]=J}set depthTexture(J){if(this._depthTexture!==null)this._depthTexture.renderTarget=null;if(J!==null)J.renderTarget=this;this._depthTexture=J}get depthTexture(){return this._depthTexture}setSize(J,Q,$=1){if(this.width!==J||this.height!==Q||this.depth!==$){this.width=J,this.height=Q,this.depth=$;for(let Z=0,W=this.textures.length;Z<W;Z++)this.textures[Z].image.width=J,this.textures[Z].image.height=Q,this.textures[Z].image.depth=$,this.textures[Z].isArrayTexture=this.textures[Z].image.depth>1;this.dispose()}this.viewport.set(0,0,J,Q),this.scissor.set(0,0,J,Q)}clone(){return new this.constructor().copy(this)}copy(J){this.width=J.width,this.height=J.height,this.depth=J.depth,this.scissor.copy(J.scissor),this.scissorTest=J.scissorTest,this.viewport.copy(J.viewport),this.textures.length=0;for(let Q=0,$=J.textures.length;Q<$;Q++){this.textures[Q]=J.textures[Q].clone(),this.textures[Q].isRenderTargetTexture=!0,this.textures[Q].renderTarget=this;let Z=Object.assign({},J.textures[Q].image);this.textures[Q].source=new p6(Z)}if(this.depthBuffer=J.depthBuffer,this.stencilBuffer=J.stencilBuffer,this.resolveDepthBuffer=J.resolveDepthBuffer,this.resolveStencilBuffer=J.resolveStencilBuffer,J.depthTexture!==null)this.depthTexture=J.depthTexture.clone();return this.samples=J.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class j9 extends DZ{constructor(J=1,Q=1,$={}){super(J,Q,$);this.isWebGLRenderTarget=!0}}class XQ extends k8{constructor(J=null,Q=1,$=1,Z=1){super(null);this.isDataArrayTexture=!0,this.image={data:J,width:Q,height:$,depth:Z},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(J){this.layerUpdates.add(J)}clearLayerUpdates(){this.layerUpdates.clear()}}class LZ extends k8{constructor(J=null,Q=1,$=1,Z=1){super(null);this.isData3DTexture=!0,this.image={data:J,width:Q,height:$,depth:Z},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class E8{constructor(J=new T(1/0,1/0,1/0),Q=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=J,this.max=Q}set(J,Q){return this.min.copy(J),this.max.copy(Q),this}setFromArray(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q+=3)this.expandByPoint(Y9.fromArray(J,Q));return this}setFromBufferAttribute(J){this.makeEmpty();for(let Q=0,$=J.count;Q<$;Q++)this.expandByPoint(Y9.fromBufferAttribute(J,Q));return this}setFromPoints(J){this.makeEmpty();for(let Q=0,$=J.length;Q<$;Q++)this.expandByPoint(J[Q]);return this}setFromCenterAndSize(J,Q){let $=Y9.copy(Q).multiplyScalar(0.5);return this.min.copy(J).sub($),this.max.copy(J).add($),this}setFromObject(J,Q=!1){return this.makeEmpty(),this.expandByObject(J,Q)}clone(){return new this.constructor().copy(this)}copy(J){return this.min.copy(J.min),this.max.copy(J.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(J){return this.isEmpty()?J.set(0,0,0):J.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(J){return this.isEmpty()?J.set(0,0,0):J.subVectors(this.max,this.min)}expandByPoint(J){return this.min.min(J),this.max.max(J),this}expandByVector(J){return this.min.sub(J),this.max.add(J),this}expandByScalar(J){return this.min.addScalar(-J),this.max.addScalar(J),this}expandByObject(J,Q=!1){J.updateWorldMatrix(!1,!1);let $=J.geometry;if($!==void 0){let W=$.getAttribute("position");if(Q===!0&&W!==void 0&&J.isInstancedMesh!==!0)for(let Y=0,X=W.count;Y<X;Y++){if(J.isMesh===!0)J.getVertexPosition(Y,Y9);else Y9.fromBufferAttribute(W,Y);Y9.applyMatrix4(J.matrixWorld),this.expandByPoint(Y9)}else{if(J.boundingBox!==void 0){if(J.boundingBox===null)J.computeBoundingBox();N7.copy(J.boundingBox)}else{if($.boundingBox===null)$.computeBoundingBox();N7.copy($.boundingBox)}N7.applyMatrix4(J.matrixWorld),this.union(N7)}}let Z=J.children;for(let W=0,Y=Z.length;W<Y;W++)this.expandByObject(Z[W],Q);return this}containsPoint(J){return J.x>=this.min.x&&J.x<=this.max.x&&J.y>=this.min.y&&J.y<=this.max.y&&J.z>=this.min.z&&J.z<=this.max.z}containsBox(J){return this.min.x<=J.min.x&&J.max.x<=this.max.x&&this.min.y<=J.min.y&&J.max.y<=this.max.y&&this.min.z<=J.min.z&&J.max.z<=this.max.z}getParameter(J,Q){return Q.set((J.x-this.min.x)/(this.max.x-this.min.x),(J.y-this.min.y)/(this.max.y-this.min.y),(J.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(J){return J.max.x>=this.min.x&&J.min.x<=this.max.x&&J.max.y>=this.min.y&&J.min.y<=this.max.y&&J.max.z>=this.min.z&&J.min.z<=this.max.z}intersectsSphere(J){return this.clampPoint(J.center,Y9),Y9.distanceToSquared(J.center)<=J.radius*J.radius}intersectsPlane(J){let Q,$;if(J.normal.x>0)Q=J.normal.x*this.min.x,$=J.normal.x*this.max.x;else Q=J.normal.x*this.max.x,$=J.normal.x*this.min.x;if(J.normal.y>0)Q+=J.normal.y*this.min.y,$+=J.normal.y*this.max.y;else Q+=J.normal.y*this.max.y,$+=J.normal.y*this.min.y;if(J.normal.z>0)Q+=J.normal.z*this.min.z,$+=J.normal.z*this.max.z;else Q+=J.normal.z*this.max.z,$+=J.normal.z*this.min.z;return Q<=-J.constant&&$>=-J.constant}intersectsTriangle(J){if(this.isEmpty())return!1;this.getCenter(M6),q7.subVectors(this.max,M6),TJ.subVectors(J.a,M6),AJ.subVectors(J.b,M6),SJ.subVectors(J.c,M6),x9.subVectors(AJ,TJ),g9.subVectors(SJ,AJ),YJ.subVectors(TJ,SJ);let Q=[0,-x9.z,x9.y,0,-g9.z,g9.y,0,-YJ.z,YJ.y,x9.z,0,-x9.x,g9.z,0,-g9.x,YJ.z,0,-YJ.x,-x9.y,x9.x,0,-g9.y,g9.x,0,-YJ.y,YJ.x,0];if(!sQ(Q,TJ,AJ,SJ,q7))return!1;if(Q=[1,0,0,0,1,0,0,0,1],!sQ(Q,TJ,AJ,SJ,q7))return!1;return O7.crossVectors(x9,g9),Q=[O7.x,O7.y,O7.z],sQ(Q,TJ,AJ,SJ,q7)}clampPoint(J,Q){return Q.copy(J).clamp(this.min,this.max)}distanceToPoint(J){return this.clampPoint(J,Y9).distanceTo(J)}getBoundingSphere(J){if(this.isEmpty())J.makeEmpty();else this.getCenter(J.center),J.radius=this.getSize(Y9).length()*0.5;return J}intersect(J){if(this.min.max(J.min),this.max.min(J.max),this.isEmpty())this.makeEmpty();return this}union(J){return this.min.min(J.min),this.max.max(J.max),this}applyMatrix4(J){if(this.isEmpty())return this;return L9[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(J),L9[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(J),L9[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(J),L9[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(J),L9[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(J),L9[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(J),L9[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(J),L9[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(J),this.setFromPoints(L9),this}translate(J){return this.min.add(J),this.max.add(J),this}equals(J){return J.min.equals(this.min)&&J.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(J){return this.min.fromArray(J.min),this.max.fromArray(J.max),this}}var L9=[new T,new T,new T,new T,new T,new T,new T,new T],Y9=new T,N7=new E8,TJ=new T,AJ=new T,SJ=new T,x9=new T,g9=new T,YJ=new T,M6=new T,q7=new T,O7=new T,XJ=new T;function sQ(J,Q,$,Z,W){for(let Y=0,X=J.length-3;Y<=X;Y+=3){XJ.fromArray(J,Y);let H=W.x*Math.abs(XJ.x)+W.y*Math.abs(XJ.y)+W.z*Math.abs(XJ.z),U=Q.dot(XJ),K=$.dot(XJ),G=Z.dot(XJ);if(Math.max(-Math.max(U,K,G),Math.min(U,K,G))>H)return!1}return!0}var zU=new E8,k6=new T,oQ=new T;class o8{constructor(J=new T,Q=-1){this.isSphere=!0,this.center=J,this.radius=Q}set(J,Q){return this.center.copy(J),this.radius=Q,this}setFromPoints(J,Q){let $=this.center;if(Q!==void 0)$.copy(Q);else zU.setFromPoints(J).getCenter($);let Z=0;for(let W=0,Y=J.length;W<Y;W++)Z=Math.max(Z,$.distanceToSquared(J[W]));return this.radius=Math.sqrt(Z),this}copy(J){return this.center.copy(J.center),this.radius=J.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(J){return J.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(J){return J.distanceTo(this.center)-this.radius}intersectsSphere(J){let Q=this.radius+J.radius;return J.center.distanceToSquared(this.center)<=Q*Q}intersectsBox(J){return J.intersectsSphere(this)}intersectsPlane(J){return Math.abs(J.distanceToPoint(this.center))<=this.radius}clampPoint(J,Q){let $=this.center.distanceToSquared(J);if(Q.copy(J),$>this.radius*this.radius)Q.sub(this.center).normalize(),Q.multiplyScalar(this.radius).add(this.center);return Q}getBoundingBox(J){if(this.isEmpty())return J.makeEmpty(),J;return J.set(this.center,this.center),J.expandByScalar(this.radius),J}applyMatrix4(J){return this.center.applyMatrix4(J),this.radius=this.radius*J.getMaxScaleOnAxis(),this}translate(J){return this.center.add(J),this}expandByPoint(J){if(this.isEmpty())return this.center.copy(J),this.radius=0,this;k6.subVectors(J,this.center);let Q=k6.lengthSq();if(Q>this.radius*this.radius){let $=Math.sqrt(Q),Z=($-this.radius)*0.5;this.center.addScaledVector(k6,Z/$),this.radius+=Z}return this}union(J){if(J.isEmpty())return this;if(this.isEmpty())return this.copy(J),this;if(this.center.equals(J.center)===!0)this.radius=Math.max(this.radius,J.radius);else oQ.subVectors(J.center,this.center).setLength(J.radius),this.expandByPoint(k6.copy(J.center).add(oQ)),this.expandByPoint(k6.copy(J.center).sub(oQ));return this}equals(J){return J.center.equals(this.center)&&J.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(J){return this.radius=J.radius,this.center.fromArray(J.center),this}}var z9=new T,iQ=new T,F7=new T,p9=new T,aQ=new T,R7=new T,rQ=new T;class FJ{constructor(J=new T,Q=new T(0,0,-1)){this.origin=J,this.direction=Q}set(J,Q){return this.origin.copy(J),this.direction.copy(Q),this}copy(J){return this.origin.copy(J.origin),this.direction.copy(J.direction),this}at(J,Q){return Q.copy(this.origin).addScaledVector(this.direction,J)}lookAt(J){return this.direction.copy(J).sub(this.origin).normalize(),this}recast(J){return this.origin.copy(this.at(J,z9)),this}closestPointToPoint(J,Q){Q.subVectors(J,this.origin);let $=Q.dot(this.direction);if($<0)return Q.copy(this.origin);return Q.copy(this.origin).addScaledVector(this.direction,$)}distanceToPoint(J){return Math.sqrt(this.distanceSqToPoint(J))}distanceSqToPoint(J){let Q=z9.subVectors(J,this.origin).dot(this.direction);if(Q<0)return this.origin.distanceToSquared(J);return z9.copy(this.origin).addScaledVector(this.direction,Q),z9.distanceToSquared(J)}distanceSqToSegment(J,Q,$,Z){iQ.copy(J).add(Q).multiplyScalar(0.5),F7.copy(Q).sub(J).normalize(),p9.copy(this.origin).sub(iQ);let W=J.distanceTo(Q)*0.5,Y=-this.direction.dot(F7),X=p9.dot(this.direction),H=-p9.dot(F7),U=p9.lengthSq(),K=Math.abs(1-Y*Y),G,E,N,F;if(K>0)if(G=Y*H-X,E=Y*X-H,F=W*K,G>=0)if(E>=-F)if(E<=F){let M=1/K;G*=M,E*=M,N=G*(G+Y*E+2*X)+E*(Y*G+E+2*H)+U}else E=W,G=Math.max(0,-(Y*E+X)),N=-G*G+E*(E+2*H)+U;else E=-W,G=Math.max(0,-(Y*E+X)),N=-G*G+E*(E+2*H)+U;else if(E<=-F)G=Math.max(0,-(-Y*W+X)),E=G>0?-W:Math.min(Math.max(-W,-H),W),N=-G*G+E*(E+2*H)+U;else if(E<=F)G=0,E=Math.min(Math.max(-W,-H),W),N=E*(E+2*H)+U;else G=Math.max(0,-(Y*W+X)),E=G>0?W:Math.min(Math.max(-W,-H),W),N=-G*G+E*(E+2*H)+U;else E=Y>0?-W:W,G=Math.max(0,-(Y*E+X)),N=-G*G+E*(E+2*H)+U;if($)$.copy(this.origin).addScaledVector(this.direction,G);if(Z)Z.copy(iQ).addScaledVector(F7,E);return N}intersectSphere(J,Q){z9.subVectors(J.center,this.origin);let $=z9.dot(this.direction),Z=z9.dot(z9)-$*$,W=J.radius*J.radius;if(Z>W)return null;let Y=Math.sqrt(W-Z),X=$-Y,H=$+Y;if(H<0)return null;if(X<0)return this.at(H,Q);return this.at(X,Q)}intersectsSphere(J){if(J.radius<0)return!1;return this.distanceSqToPoint(J.center)<=J.radius*J.radius}distanceToPlane(J){let Q=J.normal.dot(this.direction);if(Q===0){if(J.distanceToPoint(this.origin)===0)return 0;return null}let $=-(this.origin.dot(J.normal)+J.constant)/Q;return $>=0?$:null}intersectPlane(J,Q){let $=this.distanceToPlane(J);if($===null)return null;return this.at($,Q)}intersectsPlane(J){let Q=J.distanceToPoint(this.origin);if(Q===0)return!0;if(J.normal.dot(this.direction)*Q<0)return!0;return!1}intersectBox(J,Q){let $,Z,W,Y,X,H,U=1/this.direction.x,K=1/this.direction.y,G=1/this.direction.z,E=this.origin;if(U>=0)$=(J.min.x-E.x)*U,Z=(J.max.x-E.x)*U;else $=(J.max.x-E.x)*U,Z=(J.min.x-E.x)*U;if(K>=0)W=(J.min.y-E.y)*K,Y=(J.max.y-E.y)*K;else W=(J.max.y-E.y)*K,Y=(J.min.y-E.y)*K;if($>Y||W>Z)return null;if(W>$||isNaN($))$=W;if(Y<Z||isNaN(Z))Z=Y;if(G>=0)X=(J.min.z-E.z)*G,H=(J.max.z-E.z)*G;else X=(J.max.z-E.z)*G,H=(J.min.z-E.z)*G;if($>H||X>Z)return null;if(X>$||$!==$)$=X;if(H<Z||Z!==Z)Z=H;if(Z<0)return null;return this.at($>=0?$:Z,Q)}intersectsBox(J){return this.intersectBox(J,z9)!==null}intersectTriangle(J,Q,$,Z,W){aQ.subVectors(Q,J),R7.subVectors($,J),rQ.crossVectors(aQ,R7);let Y=this.direction.dot(rQ),X;if(Y>0){if(Z)return null;X=1}else if(Y<0)X=-1,Y=-Y;else return null;p9.subVectors(this.origin,J);let H=X*this.direction.dot(R7.crossVectors(p9,R7));if(H<0)return null;let U=X*this.direction.dot(aQ.cross(p9));if(U<0)return null;if(H+U>Y)return null;let K=-X*p9.dot(rQ);if(K<0)return null;return this.at(K/Y,W)}applyMatrix4(J){return this.origin.applyMatrix4(J),this.direction.transformDirection(J),this}equals(J){return J.origin.equals(this.origin)&&J.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class g0{constructor(J,Q,$,Z,W,Y,X,H,U,K,G,E,N,F,M,R){if(g0.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],J!==void 0)this.set(J,Q,$,Z,W,Y,X,H,U,K,G,E,N,F,M,R)}set(J,Q,$,Z,W,Y,X,H,U,K,G,E,N,F,M,R){let O=this.elements;return O[0]=J,O[4]=Q,O[8]=$,O[12]=Z,O[1]=W,O[5]=Y,O[9]=X,O[13]=H,O[2]=U,O[6]=K,O[10]=G,O[14]=E,O[3]=N,O[7]=F,O[11]=M,O[15]=R,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new g0().fromArray(this.elements)}copy(J){let Q=this.elements,$=J.elements;return Q[0]=$[0],Q[1]=$[1],Q[2]=$[2],Q[3]=$[3],Q[4]=$[4],Q[5]=$[5],Q[6]=$[6],Q[7]=$[7],Q[8]=$[8],Q[9]=$[9],Q[10]=$[10],Q[11]=$[11],Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],Q[15]=$[15],this}copyPosition(J){let Q=this.elements,$=J.elements;return Q[12]=$[12],Q[13]=$[13],Q[14]=$[14],this}setFromMatrix3(J){let Q=J.elements;return this.set(Q[0],Q[3],Q[6],0,Q[1],Q[4],Q[7],0,Q[2],Q[5],Q[8],0,0,0,0,1),this}extractBasis(J,Q,$){return J.setFromMatrixColumn(this,0),Q.setFromMatrixColumn(this,1),$.setFromMatrixColumn(this,2),this}makeBasis(J,Q,$){return this.set(J.x,Q.x,$.x,0,J.y,Q.y,$.y,0,J.z,Q.z,$.z,0,0,0,0,1),this}extractRotation(J){let Q=this.elements,$=J.elements,Z=1/jJ.setFromMatrixColumn(J,0).length(),W=1/jJ.setFromMatrixColumn(J,1).length(),Y=1/jJ.setFromMatrixColumn(J,2).length();return Q[0]=$[0]*Z,Q[1]=$[1]*Z,Q[2]=$[2]*Z,Q[3]=0,Q[4]=$[4]*W,Q[5]=$[5]*W,Q[6]=$[6]*W,Q[7]=0,Q[8]=$[8]*Y,Q[9]=$[9]*Y,Q[10]=$[10]*Y,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromEuler(J){let Q=this.elements,$=J.x,Z=J.y,W=J.z,Y=Math.cos($),X=Math.sin($),H=Math.cos(Z),U=Math.sin(Z),K=Math.cos(W),G=Math.sin(W);if(J.order==="XYZ"){let E=Y*K,N=Y*G,F=X*K,M=X*G;Q[0]=H*K,Q[4]=-H*G,Q[8]=U,Q[1]=N+F*U,Q[5]=E-M*U,Q[9]=-X*H,Q[2]=M-E*U,Q[6]=F+N*U,Q[10]=Y*H}else if(J.order==="YXZ"){let E=H*K,N=H*G,F=U*K,M=U*G;Q[0]=E+M*X,Q[4]=F*X-N,Q[8]=Y*U,Q[1]=Y*G,Q[5]=Y*K,Q[9]=-X,Q[2]=N*X-F,Q[6]=M+E*X,Q[10]=Y*H}else if(J.order==="ZXY"){let E=H*K,N=H*G,F=U*K,M=U*G;Q[0]=E-M*X,Q[4]=-Y*G,Q[8]=F+N*X,Q[1]=N+F*X,Q[5]=Y*K,Q[9]=M-E*X,Q[2]=-Y*U,Q[6]=X,Q[10]=Y*H}else if(J.order==="ZYX"){let E=Y*K,N=Y*G,F=X*K,M=X*G;Q[0]=H*K,Q[4]=F*U-N,Q[8]=E*U+M,Q[1]=H*G,Q[5]=M*U+E,Q[9]=N*U-F,Q[2]=-U,Q[6]=X*H,Q[10]=Y*H}else if(J.order==="YZX"){let E=Y*H,N=Y*U,F=X*H,M=X*U;Q[0]=H*K,Q[4]=M-E*G,Q[8]=F*G+N,Q[1]=G,Q[5]=Y*K,Q[9]=-X*K,Q[2]=-U*K,Q[6]=N*G+F,Q[10]=E-M*G}else if(J.order==="XZY"){let E=Y*H,N=Y*U,F=X*H,M=X*U;Q[0]=H*K,Q[4]=-G,Q[8]=U*K,Q[1]=E*G+M,Q[5]=Y*K,Q[9]=N*G-F,Q[2]=F*G-N,Q[6]=X*K,Q[10]=M*G+E}return Q[3]=0,Q[7]=0,Q[11]=0,Q[12]=0,Q[13]=0,Q[14]=0,Q[15]=1,this}makeRotationFromQuaternion(J){return this.compose(VU,J,BU)}lookAt(J,Q,$){let Z=this.elements;if(c8.subVectors(J,Q),c8.lengthSq()===0)c8.z=1;if(c8.normalize(),l9.crossVectors($,c8),l9.lengthSq()===0){if(Math.abs($.z)===1)c8.x+=0.0001;else c8.z+=0.0001;c8.normalize(),l9.crossVectors($,c8)}return l9.normalize(),M7.crossVectors(c8,l9),Z[0]=l9.x,Z[4]=M7.x,Z[8]=c8.x,Z[1]=l9.y,Z[5]=M7.y,Z[9]=c8.y,Z[2]=l9.z,Z[6]=M7.z,Z[10]=c8.z,this}multiply(J){return this.multiplyMatrices(this,J)}premultiply(J){return this.multiplyMatrices(J,this)}multiplyMatrices(J,Q){let $=J.elements,Z=Q.elements,W=this.elements,Y=$[0],X=$[4],H=$[8],U=$[12],K=$[1],G=$[5],E=$[9],N=$[13],F=$[2],M=$[6],R=$[10],O=$[14],q=$[3],C=$[7],k=$[11],z=$[15],S=Z[0],I=Z[4],w=Z[8],b=Z[12],V=Z[1],L=Z[5],_=Z[9],f=Z[13],d=Z[2],h=Z[6],o=Z[10],c=Z[14],n=Z[3],u=Z[7],G0=Z[11],X0=Z[15];return W[0]=Y*S+X*V+H*d+U*n,W[4]=Y*I+X*L+H*h+U*u,W[8]=Y*w+X*_+H*o+U*G0,W[12]=Y*b+X*f+H*c+U*X0,W[1]=K*S+G*V+E*d+N*n,W[5]=K*I+G*L+E*h+N*u,W[9]=K*w+G*_+E*o+N*G0,W[13]=K*b+G*f+E*c+N*X0,W[2]=F*S+M*V+R*d+O*n,W[6]=F*I+M*L+R*h+O*u,W[10]=F*w+M*_+R*o+O*G0,W[14]=F*b+M*f+R*c+O*X0,W[3]=q*S+C*V+k*d+z*n,W[7]=q*I+C*L+k*h+z*u,W[11]=q*w+C*_+k*o+z*G0,W[15]=q*b+C*f+k*c+z*X0,this}multiplyScalar(J){let Q=this.elements;return Q[0]*=J,Q[4]*=J,Q[8]*=J,Q[12]*=J,Q[1]*=J,Q[5]*=J,Q[9]*=J,Q[13]*=J,Q[2]*=J,Q[6]*=J,Q[10]*=J,Q[14]*=J,Q[3]*=J,Q[7]*=J,Q[11]*=J,Q[15]*=J,this}determinant(){let J=this.elements,Q=J[0],$=J[4],Z=J[8],W=J[12],Y=J[1],X=J[5],H=J[9],U=J[13],K=J[2],G=J[6],E=J[10],N=J[14],F=J[3],M=J[7],R=J[11],O=J[15];return F*(+W*H*G-Z*U*G-W*X*E+$*U*E+Z*X*N-$*H*N)+M*(+Q*H*N-Q*U*E+W*Y*E-Z*Y*N+Z*U*K-W*H*K)+R*(+Q*U*G-Q*X*N-W*Y*G+$*Y*N+W*X*K-$*U*K)+O*(-Z*X*K-Q*H*G+Q*X*E+Z*Y*G-$*Y*E+$*H*K)}transpose(){let J=this.elements,Q;return Q=J[1],J[1]=J[4],J[4]=Q,Q=J[2],J[2]=J[8],J[8]=Q,Q=J[6],J[6]=J[9],J[9]=Q,Q=J[3],J[3]=J[12],J[12]=Q,Q=J[7],J[7]=J[13],J[13]=Q,Q=J[11],J[11]=J[14],J[14]=Q,this}setPosition(J,Q,$){let Z=this.elements;if(J.isVector3)Z[12]=J.x,Z[13]=J.y,Z[14]=J.z;else Z[12]=J,Z[13]=Q,Z[14]=$;return this}invert(){let J=this.elements,Q=J[0],$=J[1],Z=J[2],W=J[3],Y=J[4],X=J[5],H=J[6],U=J[7],K=J[8],G=J[9],E=J[10],N=J[11],F=J[12],M=J[13],R=J[14],O=J[15],q=G*R*U-M*E*U+M*H*N-X*R*N-G*H*O+X*E*O,C=F*E*U-K*R*U-F*H*N+Y*R*N+K*H*O-Y*E*O,k=K*M*U-F*G*U+F*X*N-Y*M*N-K*X*O+Y*G*O,z=F*G*H-K*M*H-F*X*E+Y*M*E+K*X*R-Y*G*R,S=Q*q+$*C+Z*k+W*z;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let I=1/S;return J[0]=q*I,J[1]=(M*E*W-G*R*W-M*Z*N+$*R*N+G*Z*O-$*E*O)*I,J[2]=(X*R*W-M*H*W+M*Z*U-$*R*U-X*Z*O+$*H*O)*I,J[3]=(G*H*W-X*E*W-G*Z*U+$*E*U+X*Z*N-$*H*N)*I,J[4]=C*I,J[5]=(K*R*W-F*E*W+F*Z*N-Q*R*N-K*Z*O+Q*E*O)*I,J[6]=(F*H*W-Y*R*W-F*Z*U+Q*R*U+Y*Z*O-Q*H*O)*I,J[7]=(Y*E*W-K*H*W+K*Z*U-Q*E*U-Y*Z*N+Q*H*N)*I,J[8]=k*I,J[9]=(F*G*W-K*M*W-F*$*N+Q*M*N+K*$*O-Q*G*O)*I,J[10]=(Y*M*W-F*X*W+F*$*U-Q*M*U-Y*$*O+Q*X*O)*I,J[11]=(K*X*W-Y*G*W-K*$*U+Q*G*U+Y*$*N-Q*X*N)*I,J[12]=z*I,J[13]=(K*M*Z-F*G*Z+F*$*E-Q*M*E-K*$*R+Q*G*R)*I,J[14]=(F*X*Z-Y*M*Z-F*$*H+Q*M*H+Y*$*R-Q*X*R)*I,J[15]=(Y*G*Z-K*X*Z+K*$*H-Q*G*H-Y*$*E+Q*X*E)*I,this}scale(J){let Q=this.elements,$=J.x,Z=J.y,W=J.z;return Q[0]*=$,Q[4]*=Z,Q[8]*=W,Q[1]*=$,Q[5]*=Z,Q[9]*=W,Q[2]*=$,Q[6]*=Z,Q[10]*=W,Q[3]*=$,Q[7]*=Z,Q[11]*=W,this}getMaxScaleOnAxis(){let J=this.elements,Q=J[0]*J[0]+J[1]*J[1]+J[2]*J[2],$=J[4]*J[4]+J[5]*J[5]+J[6]*J[6],Z=J[8]*J[8]+J[9]*J[9]+J[10]*J[10];return Math.sqrt(Math.max(Q,$,Z))}makeTranslation(J,Q,$){if(J.isVector3)this.set(1,0,0,J.x,0,1,0,J.y,0,0,1,J.z,0,0,0,1);else this.set(1,0,0,J,0,1,0,Q,0,0,1,$,0,0,0,1);return this}makeRotationX(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(1,0,0,0,0,Q,-$,0,0,$,Q,0,0,0,0,1),this}makeRotationY(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,0,$,0,0,1,0,0,-$,0,Q,0,0,0,0,1),this}makeRotationZ(J){let Q=Math.cos(J),$=Math.sin(J);return this.set(Q,-$,0,0,$,Q,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(J,Q){let $=Math.cos(Q),Z=Math.sin(Q),W=1-$,Y=J.x,X=J.y,H=J.z,U=W*Y,K=W*X;return this.set(U*Y+$,U*X-Z*H,U*H+Z*X,0,U*X+Z*H,K*X+$,K*H-Z*Y,0,U*H-Z*X,K*H+Z*Y,W*H*H+$,0,0,0,0,1),this}makeScale(J,Q,$){return this.set(J,0,0,0,0,Q,0,0,0,0,$,0,0,0,0,1),this}makeShear(J,Q,$,Z,W,Y){return this.set(1,$,W,0,J,1,Y,0,Q,Z,1,0,0,0,0,1),this}compose(J,Q,$){let Z=this.elements,W=Q._x,Y=Q._y,X=Q._z,H=Q._w,U=W+W,K=Y+Y,G=X+X,E=W*U,N=W*K,F=W*G,M=Y*K,R=Y*G,O=X*G,q=H*U,C=H*K,k=H*G,z=$.x,S=$.y,I=$.z;return Z[0]=(1-(M+O))*z,Z[1]=(N+k)*z,Z[2]=(F-C)*z,Z[3]=0,Z[4]=(N-k)*S,Z[5]=(1-(E+O))*S,Z[6]=(R+q)*S,Z[7]=0,Z[8]=(F+C)*I,Z[9]=(R-q)*I,Z[10]=(1-(E+M))*I,Z[11]=0,Z[12]=J.x,Z[13]=J.y,Z[14]=J.z,Z[15]=1,this}decompose(J,Q,$){let Z=this.elements,W=jJ.set(Z[0],Z[1],Z[2]).length(),Y=jJ.set(Z[4],Z[5],Z[6]).length(),X=jJ.set(Z[8],Z[9],Z[10]).length();if(this.determinant()<0)W=-W;J.x=Z[12],J.y=Z[13],J.z=Z[14],X9.copy(this);let U=1/W,K=1/Y,G=1/X;return X9.elements[0]*=U,X9.elements[1]*=U,X9.elements[2]*=U,X9.elements[4]*=K,X9.elements[5]*=K,X9.elements[6]*=K,X9.elements[8]*=G,X9.elements[9]*=G,X9.elements[10]*=G,Q.setFromRotationMatrix(X9),$.x=W,$.y=Y,$.z=X,this}makePerspective(J,Q,$,Z,W,Y,X=2000,H=!1){let U=this.elements,K=2*W/(Q-J),G=2*W/($-Z),E=(Q+J)/(Q-J),N=($+Z)/($-Z),F,M;if(H)F=W/(Y-W),M=Y*W/(Y-W);else if(X===2000)F=-(Y+W)/(Y-W),M=-2*Y*W/(Y-W);else if(X===2001)F=-Y/(Y-W),M=-Y*W/(Y-W);else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+X);return U[0]=K,U[4]=0,U[8]=E,U[12]=0,U[1]=0,U[5]=G,U[9]=N,U[13]=0,U[2]=0,U[6]=0,U[10]=F,U[14]=M,U[3]=0,U[7]=0,U[11]=-1,U[15]=0,this}makeOrthographic(J,Q,$,Z,W,Y,X=2000,H=!1){let U=this.elements,K=2/(Q-J),G=2/($-Z),E=-(Q+J)/(Q-J),N=-($+Z)/($-Z),F,M;if(H)F=1/(Y-W),M=Y/(Y-W);else if(X===2000)F=-2/(Y-W),M=-(Y+W)/(Y-W);else if(X===2001)F=-1/(Y-W),M=-W/(Y-W);else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+X);return U[0]=K,U[4]=0,U[8]=0,U[12]=E,U[1]=0,U[5]=G,U[9]=0,U[13]=N,U[2]=0,U[6]=0,U[10]=F,U[14]=M,U[3]=0,U[7]=0,U[11]=0,U[15]=1,this}equals(J){let Q=this.elements,$=J.elements;for(let Z=0;Z<16;Z++)if(Q[Z]!==$[Z])return!1;return!0}fromArray(J,Q=0){for(let $=0;$<16;$++)this.elements[$]=J[$+Q];return this}toArray(J=[],Q=0){let $=this.elements;return J[Q]=$[0],J[Q+1]=$[1],J[Q+2]=$[2],J[Q+3]=$[3],J[Q+4]=$[4],J[Q+5]=$[5],J[Q+6]=$[6],J[Q+7]=$[7],J[Q+8]=$[8],J[Q+9]=$[9],J[Q+10]=$[10],J[Q+11]=$[11],J[Q+12]=$[12],J[Q+13]=$[13],J[Q+14]=$[14],J[Q+15]=$[15],J}}var jJ=new T,X9=new g0,VU=new T(0,0,0),BU=new T(1,1,1),l9=new T,M7=new T,c8=new T,BW=new g0,CW=new J8;class S8{constructor(J=0,Q=0,$=0,Z=S8.DEFAULT_ORDER){this.isEuler=!0,this._x=J,this._y=Q,this._z=$,this._order=Z}get x(){return this._x}set x(J){this._x=J,this._onChangeCallback()}get y(){return this._y}set y(J){this._y=J,this._onChangeCallback()}get z(){return this._z}set z(J){this._z=J,this._onChangeCallback()}get order(){return this._order}set order(J){this._order=J,this._onChangeCallback()}set(J,Q,$,Z=this._order){return this._x=J,this._y=Q,this._z=$,this._order=Z,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(J){return this._x=J._x,this._y=J._y,this._z=J._z,this._order=J._order,this._onChangeCallback(),this}setFromRotationMatrix(J,Q=this._order,$=!0){let Z=J.elements,W=Z[0],Y=Z[4],X=Z[8],H=Z[1],U=Z[5],K=Z[9],G=Z[2],E=Z[6],N=Z[10];switch(Q){case"XYZ":if(this._y=Math.asin(a0(X,-1,1)),Math.abs(X)<0.9999999)this._x=Math.atan2(-K,N),this._z=Math.atan2(-Y,W);else this._x=Math.atan2(E,U),this._z=0;break;case"YXZ":if(this._x=Math.asin(-a0(K,-1,1)),Math.abs(K)<0.9999999)this._y=Math.atan2(X,N),this._z=Math.atan2(H,U);else this._y=Math.atan2(-G,W),this._z=0;break;case"ZXY":if(this._x=Math.asin(a0(E,-1,1)),Math.abs(E)<0.9999999)this._y=Math.atan2(-G,N),this._z=Math.atan2(-Y,U);else this._y=0,this._z=Math.atan2(H,W);break;case"ZYX":if(this._y=Math.asin(-a0(G,-1,1)),Math.abs(G)<0.9999999)this._x=Math.atan2(E,N),this._z=Math.atan2(H,W);else this._x=0,this._z=Math.atan2(-Y,U);break;case"YZX":if(this._z=Math.asin(a0(H,-1,1)),Math.abs(H)<0.9999999)this._x=Math.atan2(-K,U),this._y=Math.atan2(-G,W);else this._x=0,this._y=Math.atan2(X,N);break;case"XZY":if(this._z=Math.asin(-a0(Y,-1,1)),Math.abs(Y)<0.9999999)this._x=Math.atan2(E,U),this._y=Math.atan2(X,W);else this._x=Math.atan2(-K,N),this._y=0;break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+Q)}if(this._order=Q,$===!0)this._onChangeCallback();return this}setFromQuaternion(J,Q,$){return BW.makeRotationFromQuaternion(J),this.setFromRotationMatrix(BW,Q,$)}setFromVector3(J,Q=this._order){return this.set(J.x,J.y,J.z,Q)}reorder(J){return CW.setFromEuler(this),this.setFromQuaternion(CW,J)}equals(J){return J._x===this._x&&J._y===this._y&&J._z===this._z&&J._order===this._order}fromArray(J){if(this._x=J[0],this._y=J[1],this._z=J[2],J[3]!==void 0)this._order=J[3];return this._onChangeCallback(),this}toArray(J=[],Q=0){return J[Q]=this._x,J[Q+1]=this._y,J[Q+2]=this._z,J[Q+3]=this._order,J}_onChange(J){return this._onChangeCallback=J,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}S8.DEFAULT_ORDER="XYZ";class l6{constructor(){this.mask=1}set(J){this.mask=(1<<J|0)>>>0}enable(J){this.mask|=1<<J|0}enableAll(){this.mask=-1}toggle(J){this.mask^=1<<J|0}disable(J){this.mask&=~(1<<J|0)}disableAll(){this.mask=0}test(J){return(this.mask&J.mask)!==0}isEnabled(J){return(this.mask&(1<<J|0))!==0}}var CU=0,_W=new T,yJ=new J8,V9=new g0,k7=new T,D6=new T,_U=new T,IU=new J8,IW=new T(1,0,0),PW=new T(0,1,0),wW=new T(0,0,1),TW={type:"added"},PU={type:"removed"},vJ={type:"childadded",child:null},tQ={type:"childremoved",child:null};class G8 extends o9{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:CU++}),this.uuid=e8(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=G8.DEFAULT_UP.clone();let J=new T,Q=new S8,$=new J8,Z=new T(1,1,1);function W(){$.setFromEuler(Q,!1)}function Y(){Q.setFromQuaternion($,void 0,!1)}Q._onChange(W),$._onChange(Y),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:J},rotation:{configurable:!0,enumerable:!0,value:Q},quaternion:{configurable:!0,enumerable:!0,value:$},scale:{configurable:!0,enumerable:!0,value:Z},modelViewMatrix:{value:new g0},normalMatrix:{value:new s0}}),this.matrix=new g0,this.matrixWorld=new g0,this.matrixAutoUpdate=G8.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=G8.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new l6,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(J){if(this.matrixAutoUpdate)this.updateMatrix();this.matrix.premultiply(J),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(J){return this.quaternion.premultiply(J),this}setRotationFromAxisAngle(J,Q){this.quaternion.setFromAxisAngle(J,Q)}setRotationFromEuler(J){this.quaternion.setFromEuler(J,!0)}setRotationFromMatrix(J){this.quaternion.setFromRotationMatrix(J)}setRotationFromQuaternion(J){this.quaternion.copy(J)}rotateOnAxis(J,Q){return yJ.setFromAxisAngle(J,Q),this.quaternion.multiply(yJ),this}rotateOnWorldAxis(J,Q){return yJ.setFromAxisAngle(J,Q),this.quaternion.premultiply(yJ),this}rotateX(J){return this.rotateOnAxis(IW,J)}rotateY(J){return this.rotateOnAxis(PW,J)}rotateZ(J){return this.rotateOnAxis(wW,J)}translateOnAxis(J,Q){return _W.copy(J).applyQuaternion(this.quaternion),this.position.add(_W.multiplyScalar(Q)),this}translateX(J){return this.translateOnAxis(IW,J)}translateY(J){return this.translateOnAxis(PW,J)}translateZ(J){return this.translateOnAxis(wW,J)}localToWorld(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(this.matrixWorld)}worldToLocal(J){return this.updateWorldMatrix(!0,!1),J.applyMatrix4(V9.copy(this.matrixWorld).invert())}lookAt(J,Q,$){if(J.isVector3)k7.copy(J);else k7.set(J,Q,$);let Z=this.parent;if(this.updateWorldMatrix(!0,!1),D6.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)V9.lookAt(D6,k7,this.up);else V9.lookAt(k7,D6,this.up);if(this.quaternion.setFromRotationMatrix(V9),Z)V9.extractRotation(Z.matrixWorld),yJ.setFromRotationMatrix(V9),this.quaternion.premultiply(yJ.invert())}add(J){if(arguments.length>1){for(let Q=0;Q<arguments.length;Q++)this.add(arguments[Q]);return this}if(J===this)return console.error("THREE.Object3D.add: object can't be added as a child of itself.",J),this;if(J&&J.isObject3D)J.removeFromParent(),J.parent=this,this.children.push(J),J.dispatchEvent(TW),vJ.child=J,this.dispatchEvent(vJ),vJ.child=null;else console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",J);return this}remove(J){if(arguments.length>1){for(let $=0;$<arguments.length;$++)this.remove(arguments[$]);return this}let Q=this.children.indexOf(J);if(Q!==-1)J.parent=null,this.children.splice(Q,1),J.dispatchEvent(PU),tQ.child=J,this.dispatchEvent(tQ),tQ.child=null;return this}removeFromParent(){let J=this.parent;if(J!==null)J.remove(this);return this}clear(){return this.remove(...this.children)}attach(J){if(this.updateWorldMatrix(!0,!1),V9.copy(this.matrixWorld).invert(),J.parent!==null)J.parent.updateWorldMatrix(!0,!1),V9.multiply(J.parent.matrixWorld);return J.applyMatrix4(V9),J.removeFromParent(),J.parent=this,this.children.push(J),J.updateWorldMatrix(!1,!0),J.dispatchEvent(TW),vJ.child=J,this.dispatchEvent(vJ),vJ.child=null,this}getObjectById(J){return this.getObjectByProperty("id",J)}getObjectByName(J){return this.getObjectByProperty("name",J)}getObjectByProperty(J,Q){if(this[J]===Q)return this;for(let $=0,Z=this.children.length;$<Z;$++){let Y=this.children[$].getObjectByProperty(J,Q);if(Y!==void 0)return Y}return}getObjectsByProperty(J,Q,$=[]){if(this[J]===Q)$.push(this);let Z=this.children;for(let W=0,Y=Z.length;W<Y;W++)Z[W].getObjectsByProperty(J,Q,$);return $}getWorldPosition(J){return this.updateWorldMatrix(!0,!1),J.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(D6,J,_U),J}getWorldScale(J){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(D6,IU,J),J}getWorldDirection(J){this.updateWorldMatrix(!0,!1);let Q=this.matrixWorld.elements;return J.set(Q[8],Q[9],Q[10]).normalize()}raycast(){}traverse(J){J(this);let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].traverse(J)}traverseVisible(J){if(this.visible===!1)return;J(this);let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].traverseVisible(J)}traverseAncestors(J){let Q=this.parent;if(Q!==null)J(Q),Q.traverseAncestors(J)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(J){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||J){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,J=!0}let Q=this.children;for(let $=0,Z=Q.length;$<Z;$++)Q[$].updateMatrixWorld(J)}updateWorldMatrix(J,Q){let $=this.parent;if(J===!0&&$!==null)$.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);if(Q===!0){let Z=this.children;for(let W=0,Y=Z.length;W<Y;W++)Z[W].updateWorldMatrix(!1,!0)}}toJSON(J){let Q=J===void 0||typeof J==="string",$={};if(Q)J={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},$.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let Z={};if(Z.uuid=this.uuid,Z.type=this.type,this.name!=="")Z.name=this.name;if(this.castShadow===!0)Z.castShadow=!0;if(this.receiveShadow===!0)Z.receiveShadow=!0;if(this.visible===!1)Z.visible=!1;if(this.frustumCulled===!1)Z.frustumCulled=!1;if(this.renderOrder!==0)Z.renderOrder=this.renderOrder;if(Object.keys(this.userData).length>0)Z.userData=this.userData;if(Z.layers=this.layers.mask,Z.matrix=this.matrix.toArray(),Z.up=this.up.toArray(),this.matrixAutoUpdate===!1)Z.matrixAutoUpdate=!1;if(this.isInstancedMesh){if(Z.type="InstancedMesh",Z.count=this.count,Z.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)Z.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(Z.type="BatchedMesh",Z.perObjectFrustumCulled=this.perObjectFrustumCulled,Z.sortObjects=this.sortObjects,Z.drawRanges=this._drawRanges,Z.reservedRanges=this._reservedRanges,Z.geometryInfo=this._geometryInfo.map((X)=>({...X,boundingBox:X.boundingBox?X.boundingBox.toJSON():void 0,boundingSphere:X.boundingSphere?X.boundingSphere.toJSON():void 0})),Z.instanceInfo=this._instanceInfo.map((X)=>({...X})),Z.availableInstanceIds=this._availableInstanceIds.slice(),Z.availableGeometryIds=this._availableGeometryIds.slice(),Z.nextIndexStart=this._nextIndexStart,Z.nextVertexStart=this._nextVertexStart,Z.geometryCount=this._geometryCount,Z.maxInstanceCount=this._maxInstanceCount,Z.maxVertexCount=this._maxVertexCount,Z.maxIndexCount=this._maxIndexCount,Z.geometryInitialized=this._geometryInitialized,Z.matricesTexture=this._matricesTexture.toJSON(J),Z.indirectTexture=this._indirectTexture.toJSON(J),this._colorsTexture!==null)Z.colorsTexture=this._colorsTexture.toJSON(J);if(this.boundingSphere!==null)Z.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)Z.boundingBox=this.boundingBox.toJSON()}function W(X,H){if(X[H.uuid]===void 0)X[H.uuid]=H.toJSON(J);return H.uuid}if(this.isScene){if(this.background){if(this.background.isColor)Z.background=this.background.toJSON();else if(this.background.isTexture)Z.background=this.background.toJSON(J).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)Z.environment=this.environment.toJSON(J).uuid}else if(this.isMesh||this.isLine||this.isPoints){Z.geometry=W(J.geometries,this.geometry);let X=this.geometry.parameters;if(X!==void 0&&X.shapes!==void 0){let H=X.shapes;if(Array.isArray(H))for(let U=0,K=H.length;U<K;U++){let G=H[U];W(J.shapes,G)}else W(J.shapes,H)}}if(this.isSkinnedMesh){if(Z.bindMode=this.bindMode,Z.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)W(J.skeletons,this.skeleton),Z.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let X=[];for(let H=0,U=this.material.length;H<U;H++)X.push(W(J.materials,this.material[H]));Z.material=X}else Z.material=W(J.materials,this.material);if(this.children.length>0){Z.children=[];for(let X=0;X<this.children.length;X++)Z.children.push(this.children[X].toJSON(J).object)}if(this.animations.length>0){Z.animations=[];for(let X=0;X<this.animations.length;X++){let H=this.animations[X];Z.animations.push(W(J.animations,H))}}if(Q){let X=Y(J.geometries),H=Y(J.materials),U=Y(J.textures),K=Y(J.images),G=Y(J.shapes),E=Y(J.skeletons),N=Y(J.animations),F=Y(J.nodes);if(X.length>0)$.geometries=X;if(H.length>0)$.materials=H;if(U.length>0)$.textures=U;if(K.length>0)$.images=K;if(G.length>0)$.shapes=G;if(E.length>0)$.skeletons=E;if(N.length>0)$.animations=N;if(F.length>0)$.nodes=F}return $.object=Z,$;function Y(X){let H=[];for(let U in X){let K=X[U];delete K.metadata,H.push(K)}return H}}clone(J){return new this.constructor().copy(this,J)}copy(J,Q=!0){if(this.name=J.name,this.up.copy(J.up),this.position.copy(J.position),this.rotation.order=J.rotation.order,this.quaternion.copy(J.quaternion),this.scale.copy(J.scale),this.matrix.copy(J.matrix),this.matrixWorld.copy(J.matrixWorld),this.matrixAutoUpdate=J.matrixAutoUpdate,this.matrixWorldAutoUpdate=J.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=J.matrixWorldNeedsUpdate,this.layers.mask=J.layers.mask,this.visible=J.visible,this.castShadow=J.castShadow,this.receiveShadow=J.receiveShadow,this.frustumCulled=J.frustumCulled,this.renderOrder=J.renderOrder,this.animations=J.animations.slice(),this.userData=JSON.parse(JSON.stringify(J.userData)),Q===!0)for(let $=0;$<J.children.length;$++){let Z=J.children[$];this.add(Z.clone())}return this}}G8.DEFAULT_UP=new T(0,1,0);G8.DEFAULT_MATRIX_AUTO_UPDATE=!0;G8.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var H9=new T,B9=new T,eQ=new T,C9=new T,bJ=new T,fJ=new T,AW=new T,J$=new T,Q$=new T,$$=new T,Z$=new $8,W$=new $8,Y$=new $8;class p8{constructor(J=new T,Q=new T,$=new T){this.a=J,this.b=Q,this.c=$}static getNormal(J,Q,$,Z){Z.subVectors($,Q),H9.subVectors(J,Q),Z.cross(H9);let W=Z.lengthSq();if(W>0)return Z.multiplyScalar(1/Math.sqrt(W));return Z.set(0,0,0)}static getBarycoord(J,Q,$,Z,W){H9.subVectors(Z,Q),B9.subVectors($,Q),eQ.subVectors(J,Q);let Y=H9.dot(H9),X=H9.dot(B9),H=H9.dot(eQ),U=B9.dot(B9),K=B9.dot(eQ),G=Y*U-X*X;if(G===0)return W.set(0,0,0),null;let E=1/G,N=(U*H-X*K)*E,F=(Y*K-X*H)*E;return W.set(1-N-F,F,N)}static containsPoint(J,Q,$,Z){if(this.getBarycoord(J,Q,$,Z,C9)===null)return!1;return C9.x>=0&&C9.y>=0&&C9.x+C9.y<=1}static getInterpolation(J,Q,$,Z,W,Y,X,H){if(this.getBarycoord(J,Q,$,Z,C9)===null){if(H.x=0,H.y=0,"z"in H)H.z=0;if("w"in H)H.w=0;return null}return H.setScalar(0),H.addScaledVector(W,C9.x),H.addScaledVector(Y,C9.y),H.addScaledVector(X,C9.z),H}static getInterpolatedAttribute(J,Q,$,Z,W,Y){return Z$.setScalar(0),W$.setScalar(0),Y$.setScalar(0),Z$.fromBufferAttribute(J,Q),W$.fromBufferAttribute(J,$),Y$.fromBufferAttribute(J,Z),Y.setScalar(0),Y.addScaledVector(Z$,W.x),Y.addScaledVector(W$,W.y),Y.addScaledVector(Y$,W.z),Y}static isFrontFacing(J,Q,$,Z){return H9.subVectors($,Q),B9.subVectors(J,Q),H9.cross(B9).dot(Z)<0?!0:!1}set(J,Q,$){return this.a.copy(J),this.b.copy(Q),this.c.copy($),this}setFromPointsAndIndices(J,Q,$,Z){return this.a.copy(J[Q]),this.b.copy(J[$]),this.c.copy(J[Z]),this}setFromAttributeAndIndices(J,Q,$,Z){return this.a.fromBufferAttribute(J,Q),this.b.fromBufferAttribute(J,$),this.c.fromBufferAttribute(J,Z),this}clone(){return new this.constructor().copy(this)}copy(J){return this.a.copy(J.a),this.b.copy(J.b),this.c.copy(J.c),this}getArea(){return H9.subVectors(this.c,this.b),B9.subVectors(this.a,this.b),H9.cross(B9).length()*0.5}getMidpoint(J){return J.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(J){return p8.getNormal(this.a,this.b,this.c,J)}getPlane(J){return J.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(J,Q){return p8.getBarycoord(J,this.a,this.b,this.c,Q)}getInterpolation(J,Q,$,Z,W){return p8.getInterpolation(J,this.a,this.b,this.c,Q,$,Z,W)}containsPoint(J){return p8.containsPoint(J,this.a,this.b,this.c)}isFrontFacing(J){return p8.isFrontFacing(this.a,this.b,this.c,J)}intersectsBox(J){return J.intersectsTriangle(this)}closestPointToPoint(J,Q){let $=this.a,Z=this.b,W=this.c,Y,X;bJ.subVectors(Z,$),fJ.subVectors(W,$),J$.subVectors(J,$);let H=bJ.dot(J$),U=fJ.dot(J$);if(H<=0&&U<=0)return Q.copy($);Q$.subVectors(J,Z);let K=bJ.dot(Q$),G=fJ.dot(Q$);if(K>=0&&G<=K)return Q.copy(Z);let E=H*G-K*U;if(E<=0&&H>=0&&K<=0)return Y=H/(H-K),Q.copy($).addScaledVector(bJ,Y);$$.subVectors(J,W);let N=bJ.dot($$),F=fJ.dot($$);if(F>=0&&N<=F)return Q.copy(W);let M=N*U-H*F;if(M<=0&&U>=0&&F<=0)return X=U/(U-F),Q.copy($).addScaledVector(fJ,X);let R=K*F-N*G;if(R<=0&&G-K>=0&&N-F>=0)return AW.subVectors(W,Z),X=(G-K)/(G-K+(N-F)),Q.copy(Z).addScaledVector(AW,X);let O=1/(R+M+E);return Y=M*O,X=E*O,Q.copy($).addScaledVector(bJ,Y).addScaledVector(fJ,X)}equals(J){return J.a.equals(this.a)&&J.b.equals(this.b)&&J.c.equals(this.c)}}var XX={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},m9={h:0,s:0,l:0},D7={h:0,s:0,l:0};function X$(J,Q,$){if($<0)$+=1;if($>1)$-=1;if($<0.16666666666666666)return J+(Q-J)*6*$;if($<0.5)return Q;if($<0.6666666666666666)return J+(Q-J)*6*(0.6666666666666666-$);return J}class d0{constructor(J,Q,$){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(J,Q,$)}set(J,Q,$){if(Q===void 0&&$===void 0){let Z=J;if(Z&&Z.isColor)this.copy(Z);else if(typeof Z==="number")this.setHex(Z);else if(typeof Z==="string")this.setStyle(Z)}else this.setRGB(J,Q,$);return this}setScalar(J){return this.r=J,this.g=J,this.b=J,this}setHex(J,Q="srgb"){return J=Math.floor(J),this.r=(J>>16&255)/255,this.g=(J>>8&255)/255,this.b=(J&255)/255,e0.colorSpaceToWorking(this,Q),this}setRGB(J,Q,$,Z=e0.workingColorSpace){return this.r=J,this.g=Q,this.b=$,e0.colorSpaceToWorking(this,Z),this}setHSL(J,Q,$,Z=e0.workingColorSpace){if(J=FZ(J,1),Q=a0(Q,0,1),$=a0($,0,1),Q===0)this.r=this.g=this.b=$;else{let W=$<=0.5?$*(1+Q):$+Q-$*Q,Y=2*$-W;this.r=X$(Y,W,J+0.3333333333333333),this.g=X$(Y,W,J),this.b=X$(Y,W,J-0.3333333333333333)}return e0.colorSpaceToWorking(this,Z),this}setStyle(J,Q="srgb"){function $(W){if(W===void 0)return;if(parseFloat(W)<1)console.warn("THREE.Color: Alpha component of "+J+" will be ignored.")}let Z;if(Z=/^(\w+)\(([^\)]*)\)/.exec(J)){let W,Y=Z[1],X=Z[2];switch(Y){case"rgb":case"rgba":if(W=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(X))return $(W[4]),this.setRGB(Math.min(255,parseInt(W[1],10))/255,Math.min(255,parseInt(W[2],10))/255,Math.min(255,parseInt(W[3],10))/255,Q);if(W=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(X))return $(W[4]),this.setRGB(Math.min(100,parseInt(W[1],10))/100,Math.min(100,parseInt(W[2],10))/100,Math.min(100,parseInt(W[3],10))/100,Q);break;case"hsl":case"hsla":if(W=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(X))return $(W[4]),this.setHSL(parseFloat(W[1])/360,parseFloat(W[2])/100,parseFloat(W[3])/100,Q);break;default:console.warn("THREE.Color: Unknown color model "+J)}}else if(Z=/^\#([A-Fa-f\d]+)$/.exec(J)){let W=Z[1],Y=W.length;if(Y===3)return this.setRGB(parseInt(W.charAt(0),16)/15,parseInt(W.charAt(1),16)/15,parseInt(W.charAt(2),16)/15,Q);else if(Y===6)return this.setHex(parseInt(W,16),Q);else console.warn("THREE.Color: Invalid hex color "+J)}else if(J&&J.length>0)return this.setColorName(J,Q);return this}setColorName(J,Q="srgb"){let $=XX[J.toLowerCase()];if($!==void 0)this.setHex($,Q);else console.warn("THREE.Color: Unknown color "+J);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(J){return this.r=J.r,this.g=J.g,this.b=J.b,this}copySRGBToLinear(J){return this.r=I9(J.r),this.g=I9(J.g),this.b=I9(J.b),this}copyLinearToSRGB(J){return this.r=mJ(J.r),this.g=mJ(J.g),this.b=mJ(J.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(J="srgb"){return e0.workingToColorSpace(A8.copy(this),J),Math.round(a0(A8.r*255,0,255))*65536+Math.round(a0(A8.g*255,0,255))*256+Math.round(a0(A8.b*255,0,255))}getHexString(J="srgb"){return("000000"+this.getHex(J).toString(16)).slice(-6)}getHSL(J,Q=e0.workingColorSpace){e0.workingToColorSpace(A8.copy(this),Q);let{r:$,g:Z,b:W}=A8,Y=Math.max($,Z,W),X=Math.min($,Z,W),H,U,K=(X+Y)/2;if(X===Y)H=0,U=0;else{let G=Y-X;switch(U=K<=0.5?G/(Y+X):G/(2-Y-X),Y){case $:H=(Z-W)/G+(Z<W?6:0);break;case Z:H=(W-$)/G+2;break;case W:H=($-Z)/G+4;break}H/=6}return J.h=H,J.s=U,J.l=K,J}getRGB(J,Q=e0.workingColorSpace){return e0.workingToColorSpace(A8.copy(this),Q),J.r=A8.r,J.g=A8.g,J.b=A8.b,J}getStyle(J="srgb"){e0.workingToColorSpace(A8.copy(this),J);let{r:Q,g:$,b:Z}=A8;if(J!=="srgb")return`color(${J} ${Q.toFixed(3)} ${$.toFixed(3)} ${Z.toFixed(3)})`;return`rgb(${Math.round(Q*255)},${Math.round($*255)},${Math.round(Z*255)})`}offsetHSL(J,Q,$){return this.getHSL(m9),this.setHSL(m9.h+J,m9.s+Q,m9.l+$)}add(J){return this.r+=J.r,this.g+=J.g,this.b+=J.b,this}addColors(J,Q){return this.r=J.r+Q.r,this.g=J.g+Q.g,this.b=J.b+Q.b,this}addScalar(J){return this.r+=J,this.g+=J,this.b+=J,this}sub(J){return this.r=Math.max(0,this.r-J.r),this.g=Math.max(0,this.g-J.g),this.b=Math.max(0,this.b-J.b),this}multiply(J){return this.r*=J.r,this.g*=J.g,this.b*=J.b,this}multiplyScalar(J){return this.r*=J,this.g*=J,this.b*=J,this}lerp(J,Q){return this.r+=(J.r-this.r)*Q,this.g+=(J.g-this.g)*Q,this.b+=(J.b-this.b)*Q,this}lerpColors(J,Q,$){return this.r=J.r+(Q.r-J.r)*$,this.g=J.g+(Q.g-J.g)*$,this.b=J.b+(Q.b-J.b)*$,this}lerpHSL(J,Q){this.getHSL(m9),J.getHSL(D7);let $=P6(m9.h,D7.h,Q),Z=P6(m9.s,D7.s,Q),W=P6(m9.l,D7.l,Q);return this.setHSL($,Z,W),this}setFromVector3(J){return this.r=J.x,this.g=J.y,this.b=J.z,this}applyMatrix3(J){let Q=this.r,$=this.g,Z=this.b,W=J.elements;return this.r=W[0]*Q+W[3]*$+W[6]*Z,this.g=W[1]*Q+W[4]*$+W[7]*Z,this.b=W[2]*Q+W[5]*$+W[8]*Z,this}equals(J){return J.r===this.r&&J.g===this.g&&J.b===this.b}fromArray(J,Q=0){return this.r=J[Q],this.g=J[Q+1],this.b=J[Q+2],this}toArray(J=[],Q=0){return J[Q]=this.r,J[Q+1]=this.g,J[Q+2]=this.b,J}fromBufferAttribute(J,Q){return this.r=J.getX(Q),this.g=J.getY(Q),this.b=J.getZ(Q),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var A8=new d0;d0.NAMES=XX;var wU=0;class m8 extends o9{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:wU++}),this.uuid=e8(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new d0(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(J){if(this._alphaTest>0!==J>0)this.version++;this._alphaTest=J}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(J){if(J===void 0)return;for(let Q in J){let $=J[Q];if($===void 0){console.warn(`THREE.Material: parameter '${Q}' has value of undefined.`);continue}let Z=this[Q];if(Z===void 0){console.warn(`THREE.Material: '${Q}' is not a property of THREE.${this.type}.`);continue}if(Z&&Z.isColor)Z.set($);else if(Z&&Z.isVector3&&($&&$.isVector3))Z.copy($);else this[Q]=$}}toJSON(J){let Q=J===void 0||typeof J==="string";if(Q)J={textures:{},images:{}};let $={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if($.uuid=this.uuid,$.type=this.type,this.name!=="")$.name=this.name;if(this.color&&this.color.isColor)$.color=this.color.getHex();if(this.roughness!==void 0)$.roughness=this.roughness;if(this.metalness!==void 0)$.metalness=this.metalness;if(this.sheen!==void 0)$.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)$.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)$.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)$.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1)$.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)$.specular=this.specular.getHex();if(this.specularIntensity!==void 0)$.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)$.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)$.shininess=this.shininess;if(this.clearcoat!==void 0)$.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)$.clearcoatRoughness=this.clearcoatRoughness;if(this.clearcoatMap&&this.clearcoatMap.isTexture)$.clearcoatMap=this.clearcoatMap.toJSON(J).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)$.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(J).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)$.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(J).uuid,$.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)$.sheenColorMap=this.sheenColorMap.toJSON(J).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)$.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(J).uuid;if(this.dispersion!==void 0)$.dispersion=this.dispersion;if(this.iridescence!==void 0)$.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)$.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessRange!==void 0)$.iridescenceThicknessRange=this.iridescenceThicknessRange;if(this.iridescenceMap&&this.iridescenceMap.isTexture)$.iridescenceMap=this.iridescenceMap.toJSON(J).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)$.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(J).uuid;if(this.anisotropy!==void 0)$.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)$.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)$.anisotropyMap=this.anisotropyMap.toJSON(J).uuid;if(this.map&&this.map.isTexture)$.map=this.map.toJSON(J).uuid;if(this.matcap&&this.matcap.isTexture)$.matcap=this.matcap.toJSON(J).uuid;if(this.alphaMap&&this.alphaMap.isTexture)$.alphaMap=this.alphaMap.toJSON(J).uuid;if(this.lightMap&&this.lightMap.isTexture)$.lightMap=this.lightMap.toJSON(J).uuid,$.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)$.aoMap=this.aoMap.toJSON(J).uuid,$.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)$.bumpMap=this.bumpMap.toJSON(J).uuid,$.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)$.normalMap=this.normalMap.toJSON(J).uuid,$.normalMapType=this.normalMapType,$.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)$.displacementMap=this.displacementMap.toJSON(J).uuid,$.displacementScale=this.displacementScale,$.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)$.roughnessMap=this.roughnessMap.toJSON(J).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)$.metalnessMap=this.metalnessMap.toJSON(J).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)$.emissiveMap=this.emissiveMap.toJSON(J).uuid;if(this.specularMap&&this.specularMap.isTexture)$.specularMap=this.specularMap.toJSON(J).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)$.specularIntensityMap=this.specularIntensityMap.toJSON(J).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)$.specularColorMap=this.specularColorMap.toJSON(J).uuid;if(this.envMap&&this.envMap.isTexture){if($.envMap=this.envMap.toJSON(J).uuid,this.combine!==void 0)$.combine=this.combine}if(this.envMapRotation!==void 0)$.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)$.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)$.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)$.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)$.gradientMap=this.gradientMap.toJSON(J).uuid;if(this.transmission!==void 0)$.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)$.transmissionMap=this.transmissionMap.toJSON(J).uuid;if(this.thickness!==void 0)$.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)$.thicknessMap=this.thicknessMap.toJSON(J).uuid;if(this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0)$.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)$.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)$.size=this.size;if(this.shadowSide!==null)$.shadowSide=this.shadowSide;if(this.sizeAttenuation!==void 0)$.sizeAttenuation=this.sizeAttenuation;if(this.blending!==1)$.blending=this.blending;if(this.side!==0)$.side=this.side;if(this.vertexColors===!0)$.vertexColors=!0;if(this.opacity<1)$.opacity=this.opacity;if(this.transparent===!0)$.transparent=!0;if(this.blendSrc!==204)$.blendSrc=this.blendSrc;if(this.blendDst!==205)$.blendDst=this.blendDst;if(this.blendEquation!==100)$.blendEquation=this.blendEquation;if(this.blendSrcAlpha!==null)$.blendSrcAlpha=this.blendSrcAlpha;if(this.blendDstAlpha!==null)$.blendDstAlpha=this.blendDstAlpha;if(this.blendEquationAlpha!==null)$.blendEquationAlpha=this.blendEquationAlpha;if(this.blendColor&&this.blendColor.isColor)$.blendColor=this.blendColor.getHex();if(this.blendAlpha!==0)$.blendAlpha=this.blendAlpha;if(this.depthFunc!==3)$.depthFunc=this.depthFunc;if(this.depthTest===!1)$.depthTest=this.depthTest;if(this.depthWrite===!1)$.depthWrite=this.depthWrite;if(this.colorWrite===!1)$.colorWrite=this.colorWrite;if(this.stencilWriteMask!==255)$.stencilWriteMask=this.stencilWriteMask;if(this.stencilFunc!==519)$.stencilFunc=this.stencilFunc;if(this.stencilRef!==0)$.stencilRef=this.stencilRef;if(this.stencilFuncMask!==255)$.stencilFuncMask=this.stencilFuncMask;if(this.stencilFail!==7680)$.stencilFail=this.stencilFail;if(this.stencilZFail!==7680)$.stencilZFail=this.stencilZFail;if(this.stencilZPass!==7680)$.stencilZPass=this.stencilZPass;if(this.stencilWrite===!0)$.stencilWrite=this.stencilWrite;if(this.rotation!==void 0&&this.rotation!==0)$.rotation=this.rotation;if(this.polygonOffset===!0)$.polygonOffset=!0;if(this.polygonOffsetFactor!==0)$.polygonOffsetFactor=this.polygonOffsetFactor;if(this.polygonOffsetUnits!==0)$.polygonOffsetUnits=this.polygonOffsetUnits;if(this.linewidth!==void 0&&this.linewidth!==1)$.linewidth=this.linewidth;if(this.dashSize!==void 0)$.dashSize=this.dashSize;if(this.gapSize!==void 0)$.gapSize=this.gapSize;if(this.scale!==void 0)$.scale=this.scale;if(this.dithering===!0)$.dithering=!0;if(this.alphaTest>0)$.alphaTest=this.alphaTest;if(this.alphaHash===!0)$.alphaHash=!0;if(this.alphaToCoverage===!0)$.alphaToCoverage=!0;if(this.premultipliedAlpha===!0)$.premultipliedAlpha=!0;if(this.forceSinglePass===!0)$.forceSinglePass=!0;if(this.wireframe===!0)$.wireframe=!0;if(this.wireframeLinewidth>1)$.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!=="round")$.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!=="round")$.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading===!0)$.flatShading=!0;if(this.visible===!1)$.visible=!1;if(this.toneMapped===!1)$.toneMapped=!1;if(this.fog===!1)$.fog=!1;if(Object.keys(this.userData).length>0)$.userData=this.userData;function Z(W){let Y=[];for(let X in W){let H=W[X];delete H.metadata,Y.push(H)}return Y}if(Q){let W=Z(J.textures),Y=Z(J.images);if(W.length>0)$.textures=W;if(Y.length>0)$.images=Y}return $}clone(){return new this.constructor().copy(this)}copy(J){this.name=J.name,this.blending=J.blending,this.side=J.side,this.vertexColors=J.vertexColors,this.opacity=J.opacity,this.transparent=J.transparent,this.blendSrc=J.blendSrc,this.blendDst=J.blendDst,this.blendEquation=J.blendEquation,this.blendSrcAlpha=J.blendSrcAlpha,this.blendDstAlpha=J.blendDstAlpha,this.blendEquationAlpha=J.blendEquationAlpha,this.blendColor.copy(J.blendColor),this.blendAlpha=J.blendAlpha,this.depthFunc=J.depthFunc,this.depthTest=J.depthTest,this.depthWrite=J.depthWrite,this.stencilWriteMask=J.stencilWriteMask,this.stencilFunc=J.stencilFunc,this.stencilRef=J.stencilRef,this.stencilFuncMask=J.stencilFuncMask,this.stencilFail=J.stencilFail,this.stencilZFail=J.stencilZFail,this.stencilZPass=J.stencilZPass,this.stencilWrite=J.stencilWrite;let Q=J.clippingPlanes,$=null;if(Q!==null){let Z=Q.length;$=Array(Z);for(let W=0;W!==Z;++W)$[W]=Q[W].clone()}return this.clippingPlanes=$,this.clipIntersection=J.clipIntersection,this.clipShadows=J.clipShadows,this.shadowSide=J.shadowSide,this.colorWrite=J.colorWrite,this.precision=J.precision,this.polygonOffset=J.polygonOffset,this.polygonOffsetFactor=J.polygonOffsetFactor,this.polygonOffsetUnits=J.polygonOffsetUnits,this.dithering=J.dithering,this.alphaTest=J.alphaTest,this.alphaHash=J.alphaHash,this.alphaToCoverage=J.alphaToCoverage,this.premultipliedAlpha=J.premultipliedAlpha,this.forceSinglePass=J.forceSinglePass,this.visible=J.visible,this.toneMapped=J.toneMapped,this.userData=JSON.parse(JSON.stringify(J.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(J){if(J===!0)this.version++}}class D8 extends m8{constructor(J){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new d0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new S8,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.fog=J.fog,this}}var C8=new T,L7=new K0,TU=0;class V8{constructor(J,Q,$=!1){if(Array.isArray(J))throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:TU++}),this.name="",this.array=J,this.itemSize=Q,this.count=J!==void 0?J.length/Q:0,this.normalized=$,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.name=J.name,this.array=new J.array.constructor(J.array),this.itemSize=J.itemSize,this.count=J.count,this.normalized=J.normalized,this.usage=J.usage,this.gpuType=J.gpuType,this}copyAt(J,Q,$){J*=this.itemSize,$*=Q.itemSize;for(let Z=0,W=this.itemSize;Z<W;Z++)this.array[J+Z]=Q.array[$+Z];return this}copyArray(J){return this.array.set(J),this}applyMatrix3(J){if(this.itemSize===2)for(let Q=0,$=this.count;Q<$;Q++)L7.fromBufferAttribute(this,Q),L7.applyMatrix3(J),this.setXY(Q,L7.x,L7.y);else if(this.itemSize===3)for(let Q=0,$=this.count;Q<$;Q++)C8.fromBufferAttribute(this,Q),C8.applyMatrix3(J),this.setXYZ(Q,C8.x,C8.y,C8.z);return this}applyMatrix4(J){for(let Q=0,$=this.count;Q<$;Q++)C8.fromBufferAttribute(this,Q),C8.applyMatrix4(J),this.setXYZ(Q,C8.x,C8.y,C8.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)C8.fromBufferAttribute(this,Q),C8.applyNormalMatrix(J),this.setXYZ(Q,C8.x,C8.y,C8.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)C8.fromBufferAttribute(this,Q),C8.transformDirection(J),this.setXYZ(Q,C8.x,C8.y,C8.z);return this}set(J,Q=0){return this.array.set(J,Q),this}getComponent(J,Q){let $=this.array[J*this.itemSize+Q];if(this.normalized)$=U9($,this.array);return $}setComponent(J,Q,$){if(this.normalized)$=W8($,this.array);return this.array[J*this.itemSize+Q]=$,this}getX(J){let Q=this.array[J*this.itemSize];if(this.normalized)Q=U9(Q,this.array);return Q}setX(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.array[J*this.itemSize]=Q,this}getY(J){let Q=this.array[J*this.itemSize+1];if(this.normalized)Q=U9(Q,this.array);return Q}setY(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.array[J*this.itemSize+1]=Q,this}getZ(J){let Q=this.array[J*this.itemSize+2];if(this.normalized)Q=U9(Q,this.array);return Q}setZ(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.array[J*this.itemSize+2]=Q,this}getW(J){let Q=this.array[J*this.itemSize+3];if(this.normalized)Q=U9(Q,this.array);return Q}setW(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.array[J*this.itemSize+3]=Q,this}setXY(J,Q,$){if(J*=this.itemSize,this.normalized)Q=W8(Q,this.array),$=W8($,this.array);return this.array[J+0]=Q,this.array[J+1]=$,this}setXYZ(J,Q,$,Z){if(J*=this.itemSize,this.normalized)Q=W8(Q,this.array),$=W8($,this.array),Z=W8(Z,this.array);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=Z,this}setXYZW(J,Q,$,Z,W){if(J*=this.itemSize,this.normalized)Q=W8(Q,this.array),$=W8($,this.array),Z=W8(Z,this.array),W=W8(W,this.array);return this.array[J+0]=Q,this.array[J+1]=$,this.array[J+2]=Z,this.array[J+3]=W,this}onUpload(J){return this.onUploadCallback=J,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let J={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};if(this.name!=="")J.name=this.name;if(this.usage!==35044)J.usage=this.usage;return J}}class HQ extends V8{constructor(J,Q,$){super(new Uint16Array(J),Q,$)}}class UQ extends V8{constructor(J,Q,$){super(new Uint32Array(J),Q,$)}}class O8 extends V8{constructor(J,Q,$){super(new Float32Array(J),Q,$)}}var AU=0,t8=new g0,H$=new G8,hJ=new T,n8=new E8,L6=new E8,P8=new T;class w8 extends o9{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:AU++}),this.uuid=e8(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(J){if(Array.isArray(J))this.index=new((MZ(J))?UQ:HQ)(J,1);else this.index=J;return this}setIndirect(J){return this.indirect=J,this}getIndirect(){return this.indirect}getAttribute(J){return this.attributes[J]}setAttribute(J,Q){return this.attributes[J]=Q,this}deleteAttribute(J){return delete this.attributes[J],this}hasAttribute(J){return this.attributes[J]!==void 0}addGroup(J,Q,$=0){this.groups.push({start:J,count:Q,materialIndex:$})}clearGroups(){this.groups=[]}setDrawRange(J,Q){this.drawRange.start=J,this.drawRange.count=Q}applyMatrix4(J){let Q=this.attributes.position;if(Q!==void 0)Q.applyMatrix4(J),Q.needsUpdate=!0;let $=this.attributes.normal;if($!==void 0){let W=new s0().getNormalMatrix(J);$.applyNormalMatrix(W),$.needsUpdate=!0}let Z=this.attributes.tangent;if(Z!==void 0)Z.transformDirection(J),Z.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this}applyQuaternion(J){return t8.makeRotationFromQuaternion(J),this.applyMatrix4(t8),this}rotateX(J){return t8.makeRotationX(J),this.applyMatrix4(t8),this}rotateY(J){return t8.makeRotationY(J),this.applyMatrix4(t8),this}rotateZ(J){return t8.makeRotationZ(J),this.applyMatrix4(t8),this}translate(J,Q,$){return t8.makeTranslation(J,Q,$),this.applyMatrix4(t8),this}scale(J,Q,$){return t8.makeScale(J,Q,$),this.applyMatrix4(t8),this}lookAt(J){return H$.lookAt(J),H$.updateMatrix(),this.applyMatrix4(H$.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(hJ).negate(),this.translate(hJ.x,hJ.y,hJ.z),this}setFromPoints(J){let Q=this.getAttribute("position");if(Q===void 0){let $=[];for(let Z=0,W=J.length;Z<W;Z++){let Y=J[Z];$.push(Y.x,Y.y,Y.z||0)}this.setAttribute("position",new O8($,3))}else{let $=Math.min(J.length,Q.count);for(let Z=0;Z<$;Z++){let W=J[Z];Q.setXYZ(Z,W.x,W.y,W.z||0)}if(J.length>Q.count)console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");Q.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new E8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(J!==void 0){if(this.boundingBox.setFromBufferAttribute(J),Q)for(let $=0,Z=Q.length;$<Z;$++){let W=Q[$];if(n8.setFromBufferAttribute(W),this.morphTargetsRelative)P8.addVectors(this.boundingBox.min,n8.min),this.boundingBox.expandByPoint(P8),P8.addVectors(this.boundingBox.max,n8.max),this.boundingBox.expandByPoint(P8);else this.boundingBox.expandByPoint(n8.min),this.boundingBox.expandByPoint(n8.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new o8;let J=this.attributes.position,Q=this.morphAttributes.position;if(J&&J.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(J){let $=this.boundingSphere.center;if(n8.setFromBufferAttribute(J),Q)for(let W=0,Y=Q.length;W<Y;W++){let X=Q[W];if(L6.setFromBufferAttribute(X),this.morphTargetsRelative)P8.addVectors(n8.min,L6.min),n8.expandByPoint(P8),P8.addVectors(n8.max,L6.max),n8.expandByPoint(P8);else n8.expandByPoint(L6.min),n8.expandByPoint(L6.max)}n8.getCenter($);let Z=0;for(let W=0,Y=J.count;W<Y;W++)P8.fromBufferAttribute(J,W),Z=Math.max(Z,$.distanceToSquared(P8));if(Q)for(let W=0,Y=Q.length;W<Y;W++){let X=Q[W],H=this.morphTargetsRelative;for(let U=0,K=X.count;U<K;U++){if(P8.fromBufferAttribute(X,U),H)hJ.fromBufferAttribute(J,U),P8.add(hJ);Z=Math.max(Z,$.distanceToSquared(P8))}}if(this.boundingSphere.radius=Math.sqrt(Z),isNaN(this.boundingSphere.radius))console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let J=this.index,Q=this.attributes;if(J===null||Q.position===void 0||Q.normal===void 0||Q.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:$,normal:Z,uv:W}=Q;if(this.hasAttribute("tangent")===!1)this.setAttribute("tangent",new V8(new Float32Array(4*$.count),4));let Y=this.getAttribute("tangent"),X=[],H=[];for(let w=0;w<$.count;w++)X[w]=new T,H[w]=new T;let U=new T,K=new T,G=new T,E=new K0,N=new K0,F=new K0,M=new T,R=new T;function O(w,b,V){U.fromBufferAttribute($,w),K.fromBufferAttribute($,b),G.fromBufferAttribute($,V),E.fromBufferAttribute(W,w),N.fromBufferAttribute(W,b),F.fromBufferAttribute(W,V),K.sub(U),G.sub(U),N.sub(E),F.sub(E);let L=1/(N.x*F.y-F.x*N.y);if(!isFinite(L))return;M.copy(K).multiplyScalar(F.y).addScaledVector(G,-N.y).multiplyScalar(L),R.copy(G).multiplyScalar(N.x).addScaledVector(K,-F.x).multiplyScalar(L),X[w].add(M),X[b].add(M),X[V].add(M),H[w].add(R),H[b].add(R),H[V].add(R)}let q=this.groups;if(q.length===0)q=[{start:0,count:J.count}];for(let w=0,b=q.length;w<b;++w){let V=q[w],L=V.start,_=V.count;for(let f=L,d=L+_;f<d;f+=3)O(J.getX(f+0),J.getX(f+1),J.getX(f+2))}let C=new T,k=new T,z=new T,S=new T;function I(w){z.fromBufferAttribute(Z,w),S.copy(z);let b=X[w];C.copy(b),C.sub(z.multiplyScalar(z.dot(b))).normalize(),k.crossVectors(S,b);let L=k.dot(H[w])<0?-1:1;Y.setXYZW(w,C.x,C.y,C.z,L)}for(let w=0,b=q.length;w<b;++w){let V=q[w],L=V.start,_=V.count;for(let f=L,d=L+_;f<d;f+=3)I(J.getX(f+0)),I(J.getX(f+1)),I(J.getX(f+2))}}computeVertexNormals(){let J=this.index,Q=this.getAttribute("position");if(Q!==void 0){let $=this.getAttribute("normal");if($===void 0)$=new V8(new Float32Array(Q.count*3),3),this.setAttribute("normal",$);else for(let E=0,N=$.count;E<N;E++)$.setXYZ(E,0,0,0);let Z=new T,W=new T,Y=new T,X=new T,H=new T,U=new T,K=new T,G=new T;if(J)for(let E=0,N=J.count;E<N;E+=3){let F=J.getX(E+0),M=J.getX(E+1),R=J.getX(E+2);Z.fromBufferAttribute(Q,F),W.fromBufferAttribute(Q,M),Y.fromBufferAttribute(Q,R),K.subVectors(Y,W),G.subVectors(Z,W),K.cross(G),X.fromBufferAttribute($,F),H.fromBufferAttribute($,M),U.fromBufferAttribute($,R),X.add(K),H.add(K),U.add(K),$.setXYZ(F,X.x,X.y,X.z),$.setXYZ(M,H.x,H.y,H.z),$.setXYZ(R,U.x,U.y,U.z)}else for(let E=0,N=Q.count;E<N;E+=3)Z.fromBufferAttribute(Q,E+0),W.fromBufferAttribute(Q,E+1),Y.fromBufferAttribute(Q,E+2),K.subVectors(Y,W),G.subVectors(Z,W),K.cross(G),$.setXYZ(E+0,K.x,K.y,K.z),$.setXYZ(E+1,K.x,K.y,K.z),$.setXYZ(E+2,K.x,K.y,K.z);this.normalizeNormals(),$.needsUpdate=!0}}normalizeNormals(){let J=this.attributes.normal;for(let Q=0,$=J.count;Q<$;Q++)P8.fromBufferAttribute(J,Q),P8.normalize(),J.setXYZ(Q,P8.x,P8.y,P8.z)}toNonIndexed(){function J(X,H){let{array:U,itemSize:K,normalized:G}=X,E=new U.constructor(H.length*K),N=0,F=0;for(let M=0,R=H.length;M<R;M++){if(X.isInterleavedBufferAttribute)N=H[M]*X.data.stride+X.offset;else N=H[M]*K;for(let O=0;O<K;O++)E[F++]=U[N++]}return new V8(E,K,G)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let Q=new w8,$=this.index.array,Z=this.attributes;for(let X in Z){let H=Z[X],U=J(H,$);Q.setAttribute(X,U)}let W=this.morphAttributes;for(let X in W){let H=[],U=W[X];for(let K=0,G=U.length;K<G;K++){let E=U[K],N=J(E,$);H.push(N)}Q.morphAttributes[X]=H}Q.morphTargetsRelative=this.morphTargetsRelative;let Y=this.groups;for(let X=0,H=Y.length;X<H;X++){let U=Y[X];Q.addGroup(U.start,U.count,U.materialIndex)}return Q}toJSON(){let J={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(J.uuid=this.uuid,J.type=this.type,this.name!=="")J.name=this.name;if(Object.keys(this.userData).length>0)J.userData=this.userData;if(this.parameters!==void 0){let H=this.parameters;for(let U in H)if(H[U]!==void 0)J[U]=H[U];return J}J.data={attributes:{}};let Q=this.index;if(Q!==null)J.data.index={type:Q.array.constructor.name,array:Array.prototype.slice.call(Q.array)};let $=this.attributes;for(let H in $){let U=$[H];J.data.attributes[H]=U.toJSON(J.data)}let Z={},W=!1;for(let H in this.morphAttributes){let U=this.morphAttributes[H],K=[];for(let G=0,E=U.length;G<E;G++){let N=U[G];K.push(N.toJSON(J.data))}if(K.length>0)Z[H]=K,W=!0}if(W)J.data.morphAttributes=Z,J.data.morphTargetsRelative=this.morphTargetsRelative;let Y=this.groups;if(Y.length>0)J.data.groups=JSON.parse(JSON.stringify(Y));let X=this.boundingSphere;if(X!==null)J.data.boundingSphere=X.toJSON();return J}clone(){return new this.constructor().copy(this)}copy(J){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let Q={};this.name=J.name;let $=J.index;if($!==null)this.setIndex($.clone());let Z=J.attributes;for(let U in Z){let K=Z[U];this.setAttribute(U,K.clone(Q))}let W=J.morphAttributes;for(let U in W){let K=[],G=W[U];for(let E=0,N=G.length;E<N;E++)K.push(G[E].clone(Q));this.morphAttributes[U]=K}this.morphTargetsRelative=J.morphTargetsRelative;let Y=J.groups;for(let U=0,K=Y.length;U<K;U++){let G=Y[U];this.addGroup(G.start,G.count,G.materialIndex)}let X=J.boundingBox;if(X!==null)this.boundingBox=X.clone();let H=J.boundingSphere;if(H!==null)this.boundingSphere=H.clone();return this.drawRange.start=J.drawRange.start,this.drawRange.count=J.drawRange.count,this.userData=J.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}var SW=new g0,HJ=new FJ,z7=new o8,jW=new T,V7=new T,B7=new T,C7=new T,U$=new T,_7=new T,yW=new T,I7=new T;class j0 extends G8{constructor(J=new w8,Q=new D8){super();this.isMesh=!0,this.type="Mesh",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(J,Q){if(super.copy(J,Q),J.morphTargetInfluences!==void 0)this.morphTargetInfluences=J.morphTargetInfluences.slice();if(J.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},J.morphTargetDictionary);return this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let Z=Q[$[0]];if(Z!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let W=0,Y=Z.length;W<Y;W++){let X=Z[W].name||String(W);this.morphTargetInfluences.push(0),this.morphTargetDictionary[X]=W}}}}getVertexPosition(J,Q){let $=this.geometry,Z=$.attributes.position,W=$.morphAttributes.position,Y=$.morphTargetsRelative;Q.fromBufferAttribute(Z,J);let X=this.morphTargetInfluences;if(W&&X){_7.set(0,0,0);for(let H=0,U=W.length;H<U;H++){let K=X[H],G=W[H];if(K===0)continue;if(U$.fromBufferAttribute(G,J),Y)_7.addScaledVector(U$,K);else _7.addScaledVector(U$.sub(Q),K)}Q.add(_7)}return Q}raycast(J,Q){let $=this.geometry,Z=this.material,W=this.matrixWorld;if(Z===void 0)return;if($.boundingSphere===null)$.computeBoundingSphere();if(z7.copy($.boundingSphere),z7.applyMatrix4(W),HJ.copy(J.ray).recast(J.near),z7.containsPoint(HJ.origin)===!1){if(HJ.intersectSphere(z7,jW)===null)return;if(HJ.origin.distanceToSquared(jW)>(J.far-J.near)**2)return}if(SW.copy(W).invert(),HJ.copy(J.ray).applyMatrix4(SW),$.boundingBox!==null){if(HJ.intersectsBox($.boundingBox)===!1)return}this._computeIntersections(J,Q,HJ)}_computeIntersections(J,Q,$){let Z,W=this.geometry,Y=this.material,X=W.index,H=W.attributes.position,U=W.attributes.uv,K=W.attributes.uv1,G=W.attributes.normal,E=W.groups,N=W.drawRange;if(X!==null)if(Array.isArray(Y))for(let F=0,M=E.length;F<M;F++){let R=E[F],O=Y[R.materialIndex],q=Math.max(R.start,N.start),C=Math.min(X.count,Math.min(R.start+R.count,N.start+N.count));for(let k=q,z=C;k<z;k+=3){let S=X.getX(k),I=X.getX(k+1),w=X.getX(k+2);if(Z=P7(this,O,J,$,U,K,G,S,I,w),Z)Z.faceIndex=Math.floor(k/3),Z.face.materialIndex=R.materialIndex,Q.push(Z)}}else{let F=Math.max(0,N.start),M=Math.min(X.count,N.start+N.count);for(let R=F,O=M;R<O;R+=3){let q=X.getX(R),C=X.getX(R+1),k=X.getX(R+2);if(Z=P7(this,Y,J,$,U,K,G,q,C,k),Z)Z.faceIndex=Math.floor(R/3),Q.push(Z)}}else if(H!==void 0)if(Array.isArray(Y))for(let F=0,M=E.length;F<M;F++){let R=E[F],O=Y[R.materialIndex],q=Math.max(R.start,N.start),C=Math.min(H.count,Math.min(R.start+R.count,N.start+N.count));for(let k=q,z=C;k<z;k+=3){let S=k,I=k+1,w=k+2;if(Z=P7(this,O,J,$,U,K,G,S,I,w),Z)Z.faceIndex=Math.floor(k/3),Z.face.materialIndex=R.materialIndex,Q.push(Z)}}else{let F=Math.max(0,N.start),M=Math.min(H.count,N.start+N.count);for(let R=F,O=M;R<O;R+=3){let q=R,C=R+1,k=R+2;if(Z=P7(this,Y,J,$,U,K,G,q,C,k),Z)Z.faceIndex=Math.floor(R/3),Q.push(Z)}}}}function SU(J,Q,$,Z,W,Y,X,H){let U;if(Q.side===1)U=Z.intersectTriangle(X,Y,W,!0,H);else U=Z.intersectTriangle(W,Y,X,Q.side===0,H);if(U===null)return null;I7.copy(H),I7.applyMatrix4(J.matrixWorld);let K=$.ray.origin.distanceTo(I7);if(K<$.near||K>$.far)return null;return{distance:K,point:I7.clone(),object:J}}function P7(J,Q,$,Z,W,Y,X,H,U,K){J.getVertexPosition(H,V7),J.getVertexPosition(U,B7),J.getVertexPosition(K,C7);let G=SU(J,Q,$,Z,V7,B7,C7,yW);if(G){let E=new T;if(p8.getBarycoord(yW,V7,B7,C7,E),W)G.uv=p8.getInterpolatedAttribute(W,H,U,K,E,new K0);if(Y)G.uv1=p8.getInterpolatedAttribute(Y,H,U,K,E,new K0);if(X){if(G.normal=p8.getInterpolatedAttribute(X,H,U,K,E,new T),G.normal.dot(Z.direction)>0)G.normal.multiplyScalar(-1)}let N={a:H,b:U,c:K,normal:new T,materialIndex:0};p8.getNormal(V7,B7,C7,N.normal),G.face=N,G.barycoord=E}return G}class Q9 extends w8{constructor(J=1,Q=1,$=1,Z=1,W=1,Y=1){super();this.type="BoxGeometry",this.parameters={width:J,height:Q,depth:$,widthSegments:Z,heightSegments:W,depthSegments:Y};let X=this;Z=Math.floor(Z),W=Math.floor(W),Y=Math.floor(Y);let H=[],U=[],K=[],G=[],E=0,N=0;F("z","y","x",-1,-1,$,Q,J,Y,W,0),F("z","y","x",1,-1,$,Q,-J,Y,W,1),F("x","z","y",1,1,J,$,Q,Z,Y,2),F("x","z","y",1,-1,J,$,-Q,Z,Y,3),F("x","y","z",1,-1,J,Q,$,Z,W,4),F("x","y","z",-1,-1,J,Q,-$,Z,W,5),this.setIndex(H),this.setAttribute("position",new O8(U,3)),this.setAttribute("normal",new O8(K,3)),this.setAttribute("uv",new O8(G,2));function F(M,R,O,q,C,k,z,S,I,w,b){let V=k/I,L=z/w,_=k/2,f=z/2,d=S/2,h=I+1,o=w+1,c=0,n=0,u=new T;for(let G0=0;G0<o;G0++){let X0=G0*L-f;for(let _0=0;_0<h;_0++){let S0=_0*V-_;u[M]=S0*q,u[R]=X0*C,u[O]=d,U.push(u.x,u.y,u.z),u[M]=0,u[R]=0,u[O]=S>0?1:-1,K.push(u.x,u.y,u.z),G.push(_0/I),G.push(1-G0/w),c+=1}}for(let G0=0;G0<w;G0++)for(let X0=0;X0<I;X0++){let _0=E+X0+h*G0,S0=E+X0+h*(G0+1),l0=E+(X0+1)+h*(G0+1),u0=E+(X0+1)+h*G0;H.push(_0,S0,u0),H.push(S0,l0,u0),n+=6}X.addGroup(N,n,b),N+=n,E+=c}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new Q9(J.width,J.height,J.depth,J.widthSegments,J.heightSegments,J.depthSegments)}}function RJ(J){let Q={};for(let $ in J){Q[$]={};for(let Z in J[$]){let W=J[$][Z];if(W&&(W.isColor||W.isMatrix3||W.isMatrix4||W.isVector2||W.isVector3||W.isVector4||W.isTexture||W.isQuaternion))if(W.isRenderTargetTexture)console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),Q[$][Z]=null;else Q[$][Z]=W.clone();else if(Array.isArray(W))Q[$][Z]=W.slice();else Q[$][Z]=W}}return Q}function y8(J){let Q={};for(let $=0;$<J.length;$++){let Z=RJ(J[$]);for(let W in Z)Q[W]=Z[W]}return Q}function jU(J){let Q=[];for(let $=0;$<J.length;$++)Q.push(J[$].clone());return Q}function zZ(J){let Q=J.getRenderTarget();if(Q===null)return J.outputColorSpace;if(Q.isXRRenderTarget===!0)return Q.texture.colorSpace;return e0.workingColorSpace}var HX={clone:RJ,merge:y8},yU=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vU=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class M9 extends m8{constructor(J){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yU,this.fragmentShader=vU,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,J!==void 0)this.setValues(J)}copy(J){return super.copy(J),this.fragmentShader=J.fragmentShader,this.vertexShader=J.vertexShader,this.uniforms=RJ(J.uniforms),this.uniformsGroups=jU(J.uniformsGroups),this.defines=Object.assign({},J.defines),this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.fog=J.fog,this.lights=J.lights,this.clipping=J.clipping,this.extensions=Object.assign({},J.extensions),this.glslVersion=J.glslVersion,this}toJSON(J){let Q=super.toJSON(J);Q.glslVersion=this.glslVersion,Q.uniforms={};for(let Z in this.uniforms){let Y=this.uniforms[Z].value;if(Y&&Y.isTexture)Q.uniforms[Z]={type:"t",value:Y.toJSON(J).uuid};else if(Y&&Y.isColor)Q.uniforms[Z]={type:"c",value:Y.getHex()};else if(Y&&Y.isVector2)Q.uniforms[Z]={type:"v2",value:Y.toArray()};else if(Y&&Y.isVector3)Q.uniforms[Z]={type:"v3",value:Y.toArray()};else if(Y&&Y.isVector4)Q.uniforms[Z]={type:"v4",value:Y.toArray()};else if(Y&&Y.isMatrix3)Q.uniforms[Z]={type:"m3",value:Y.toArray()};else if(Y&&Y.isMatrix4)Q.uniforms[Z]={type:"m4",value:Y.toArray()};else Q.uniforms[Z]={value:Y}}if(Object.keys(this.defines).length>0)Q.defines=this.defines;Q.vertexShader=this.vertexShader,Q.fragmentShader=this.fragmentShader,Q.lights=this.lights,Q.clipping=this.clipping;let $={};for(let Z in this.extensions)if(this.extensions[Z]===!0)$[Z]=!0;if(Object.keys($).length>0)Q.extensions=$;return Q}}class KQ extends G8{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new g0,this.projectionMatrix=new g0,this.projectionMatrixInverse=new g0,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(J,Q){return super.copy(J,Q),this.matrixWorldInverse.copy(J.matrixWorldInverse),this.projectionMatrix.copy(J.projectionMatrix),this.projectionMatrixInverse.copy(J.projectionMatrixInverse),this.coordinateSystem=J.coordinateSystem,this}getWorldDirection(J){return super.getWorldDirection(J).negate()}updateMatrixWorld(J){super.updateMatrixWorld(J),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(J,Q){super.updateWorldMatrix(J,Q),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}var d9=new T,vW=new K0,bW=new K0;class z8 extends KQ{constructor(J=50,Q=1,$=0.1,Z=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=J,this.zoom=1,this.near=$,this.far=Z,this.focus=10,this.aspect=Q,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.fov=J.fov,this.zoom=J.zoom,this.near=J.near,this.far=J.far,this.focus=J.focus,this.aspect=J.aspect,this.view=J.view===null?null:Object.assign({},J.view),this.filmGauge=J.filmGauge,this.filmOffset=J.filmOffset,this}setFocalLength(J){let Q=0.5*this.getFilmHeight()/J;this.fov=KJ*2*Math.atan(Q),this.updateProjectionMatrix()}getFocalLength(){let J=Math.tan(I6*0.5*this.fov);return 0.5*this.getFilmHeight()/J}getEffectiveFOV(){return KJ*2*Math.atan(Math.tan(I6*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(J,Q,$){d9.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),Q.set(d9.x,d9.y).multiplyScalar(-J/d9.z),d9.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),$.set(d9.x,d9.y).multiplyScalar(-J/d9.z)}getViewSize(J,Q){return this.getViewBounds(J,vW,bW),Q.subVectors(bW,vW)}setViewOffset(J,Q,$,Z,W,Y){if(this.aspect=J/Q,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=Z,this.view.width=W,this.view.height=Y,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=this.near,Q=J*Math.tan(I6*0.5*this.fov)/this.zoom,$=2*Q,Z=this.aspect*$,W=-0.5*Z,Y=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:H,fullHeight:U}=Y;W+=Y.offsetX*Z/H,Q-=Y.offsetY*$/U,Z*=Y.width/H,$*=Y.height/U}let X=this.filmOffset;if(X!==0)W+=J*X/this.getFilmWidth();this.projectionMatrix.makePerspective(W,W+Z,Q,Q-$,J,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.fov=this.fov,Q.object.zoom=this.zoom,Q.object.near=this.near,Q.object.far=this.far,Q.object.focus=this.focus,Q.object.aspect=this.aspect,this.view!==null)Q.object.view=Object.assign({},this.view);return Q.object.filmGauge=this.filmGauge,Q.object.filmOffset=this.filmOffset,Q}}var xJ=-90,gJ=1;class VZ extends G8{constructor(J,Q,$){super();this.type="CubeCamera",this.renderTarget=$,this.coordinateSystem=null,this.activeMipmapLevel=0;let Z=new z8(xJ,gJ,J,Q);Z.layers=this.layers,this.add(Z);let W=new z8(xJ,gJ,J,Q);W.layers=this.layers,this.add(W);let Y=new z8(xJ,gJ,J,Q);Y.layers=this.layers,this.add(Y);let X=new z8(xJ,gJ,J,Q);X.layers=this.layers,this.add(X);let H=new z8(xJ,gJ,J,Q);H.layers=this.layers,this.add(H);let U=new z8(xJ,gJ,J,Q);U.layers=this.layers,this.add(U)}updateCoordinateSystem(){let J=this.coordinateSystem,Q=this.children.concat(),[$,Z,W,Y,X,H]=Q;for(let U of Q)this.remove(U);if(J===2000)$.up.set(0,1,0),$.lookAt(1,0,0),Z.up.set(0,1,0),Z.lookAt(-1,0,0),W.up.set(0,0,-1),W.lookAt(0,1,0),Y.up.set(0,0,1),Y.lookAt(0,-1,0),X.up.set(0,1,0),X.lookAt(0,0,1),H.up.set(0,1,0),H.lookAt(0,0,-1);else if(J===2001)$.up.set(0,-1,0),$.lookAt(-1,0,0),Z.up.set(0,-1,0),Z.lookAt(1,0,0),W.up.set(0,0,1),W.lookAt(0,1,0),Y.up.set(0,0,-1),Y.lookAt(0,-1,0),X.up.set(0,-1,0),X.lookAt(0,0,1),H.up.set(0,-1,0),H.lookAt(0,0,-1);else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+J);for(let U of Q)this.add(U),U.updateMatrixWorld()}update(J,Q){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:$,activeMipmapLevel:Z}=this;if(this.coordinateSystem!==J.coordinateSystem)this.coordinateSystem=J.coordinateSystem,this.updateCoordinateSystem();let[W,Y,X,H,U,K]=this.children,G=J.getRenderTarget(),E=J.getActiveCubeFace(),N=J.getActiveMipmapLevel(),F=J.xr.enabled;J.xr.enabled=!1;let M=$.texture.generateMipmaps;$.texture.generateMipmaps=!1,J.setRenderTarget($,0,Z),J.render(Q,W),J.setRenderTarget($,1,Z),J.render(Q,Y),J.setRenderTarget($,2,Z),J.render(Q,X),J.setRenderTarget($,3,Z),J.render(Q,H),J.setRenderTarget($,4,Z),J.render(Q,U),$.texture.generateMipmaps=M,J.setRenderTarget($,5,Z),J.render(Q,K),J.setRenderTarget(G,E,N),J.xr.enabled=F,$.texture.needsPMREMUpdate=!0}}class GQ extends k8{constructor(J=[],Q=301,$,Z,W,Y,X,H,U,K){super(J,Q,$,Z,W,Y,X,H,U,K);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(J){this.image=J}}class BZ extends j9{constructor(J=1,Q={}){super(J,J,Q);this.isWebGLCubeRenderTarget=!0;let $={width:J,height:J,depth:1},Z=[$,$,$,$,$,$];this.texture=new GQ(Z),this._setTextureOptions(Q),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(J,Q){this.texture.type=Q.type,this.texture.colorSpace=Q.colorSpace,this.texture.generateMipmaps=Q.generateMipmaps,this.texture.minFilter=Q.minFilter,this.texture.magFilter=Q.magFilter;let $={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},Z=new Q9(5,5,5),W=new M9({name:"CubemapFromEquirect",uniforms:RJ($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,side:1,blending:0});W.uniforms.tEquirect.value=Q;let Y=new j0(Z,W),X=Q.minFilter;if(Q.minFilter===1008)Q.minFilter=1006;return new VZ(1,10,this).update(J,Y),Q.minFilter=X,Y.geometry.dispose(),Y.material.dispose(),this}clear(J,Q=!0,$=!0,Z=!0){let W=J.getRenderTarget();for(let Y=0;Y<6;Y++)J.setRenderTarget(this,Y),J.clear(Q,$,Z);J.setRenderTarget(W)}}class K8 extends G8{constructor(){super();this.isGroup=!0,this.type="Group"}}var bU={type:"move"};class m6{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new K8,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new K8,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new K8,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T;return this._grip}dispatchEvent(J){if(this._targetRay!==null)this._targetRay.dispatchEvent(J);if(this._grip!==null)this._grip.dispatchEvent(J);if(this._hand!==null)this._hand.dispatchEvent(J);return this}connect(J){if(J&&J.hand){let Q=this._hand;if(Q)for(let $ of J.hand.values())this._getHandJoint(Q,$)}return this.dispatchEvent({type:"connected",data:J}),this}disconnect(J){if(this.dispatchEvent({type:"disconnected",data:J}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(J,Q,$){let Z=null,W=null,Y=null,X=this._targetRay,H=this._grip,U=this._hand;if(J&&Q.session.visibilityState!=="visible-blurred"){if(U&&J.hand){Y=!0;for(let M of J.hand.values()){let R=Q.getJointPose(M,$),O=this._getHandJoint(U,M);if(R!==null)O.matrix.fromArray(R.transform.matrix),O.matrix.decompose(O.position,O.rotation,O.scale),O.matrixWorldNeedsUpdate=!0,O.jointRadius=R.radius;O.visible=R!==null}let K=U.joints["index-finger-tip"],G=U.joints["thumb-tip"],E=K.position.distanceTo(G.position),N=0.02,F=0.005;if(U.inputState.pinching&&E>N+F)U.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:J.handedness,target:this});else if(!U.inputState.pinching&&E<=N-F)U.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:J.handedness,target:this})}else if(H!==null&&J.gripSpace){if(W=Q.getPose(J.gripSpace,$),W!==null){if(H.matrix.fromArray(W.transform.matrix),H.matrix.decompose(H.position,H.rotation,H.scale),H.matrixWorldNeedsUpdate=!0,W.linearVelocity)H.hasLinearVelocity=!0,H.linearVelocity.copy(W.linearVelocity);else H.hasLinearVelocity=!1;if(W.angularVelocity)H.hasAngularVelocity=!0,H.angularVelocity.copy(W.angularVelocity);else H.hasAngularVelocity=!1}}if(X!==null){if(Z=Q.getPose(J.targetRaySpace,$),Z===null&&W!==null)Z=W;if(Z!==null){if(X.matrix.fromArray(Z.transform.matrix),X.matrix.decompose(X.position,X.rotation,X.scale),X.matrixWorldNeedsUpdate=!0,Z.linearVelocity)X.hasLinearVelocity=!0,X.linearVelocity.copy(Z.linearVelocity);else X.hasLinearVelocity=!1;if(Z.angularVelocity)X.hasAngularVelocity=!0,X.angularVelocity.copy(Z.angularVelocity);else X.hasAngularVelocity=!1;this.dispatchEvent(bU)}}}if(X!==null)X.visible=Z!==null;if(H!==null)H.visible=W!==null;if(U!==null)U.visible=Y!==null;return this}_getHandJoint(J,Q){if(J.joints[Q.jointName]===void 0){let $=new K8;$.matrixAutoUpdate=!1,$.visible=!1,J.joints[Q.jointName]=$,J.add($)}return J.joints[Q.jointName]}}class i9 extends G8{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new S8,this.environmentIntensity=1,this.environmentRotation=new S8,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(J,Q){if(super.copy(J,Q),J.background!==null)this.background=J.background.clone();if(J.environment!==null)this.environment=J.environment.clone();if(J.fog!==null)this.fog=J.fog.clone();if(this.backgroundBlurriness=J.backgroundBlurriness,this.backgroundIntensity=J.backgroundIntensity,this.backgroundRotation.copy(J.backgroundRotation),this.environmentIntensity=J.environmentIntensity,this.environmentRotation.copy(J.environmentRotation),J.overrideMaterial!==null)this.overrideMaterial=J.overrideMaterial.clone();return this.matrixAutoUpdate=J.matrixAutoUpdate,this}toJSON(J){let Q=super.toJSON(J);if(this.fog!==null)Q.object.fog=this.fog.toJSON();if(this.backgroundBlurriness>0)Q.object.backgroundBlurriness=this.backgroundBlurriness;if(this.backgroundIntensity!==1)Q.object.backgroundIntensity=this.backgroundIntensity;if(Q.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1)Q.object.environmentIntensity=this.environmentIntensity;return Q.object.environmentRotation=this.environmentRotation.toArray(),Q}}class d6{constructor(J,Q){this.isInterleavedBuffer=!0,this.array=J,this.stride=Q,this.count=J!==void 0?J.length/Q:0,this.usage=35044,this.updateRanges=[],this.version=0,this.uuid=e8()}onUploadCallback(){}set needsUpdate(J){if(J===!0)this.version++}setUsage(J){return this.usage=J,this}addUpdateRange(J,Q){this.updateRanges.push({start:J,count:Q})}clearUpdateRanges(){this.updateRanges.length=0}copy(J){return this.array=new J.array.constructor(J.array),this.count=J.count,this.stride=J.stride,this.usage=J.usage,this}copyAt(J,Q,$){J*=this.stride,$*=Q.stride;for(let Z=0,W=this.stride;Z<W;Z++)this.array[J+Z]=Q.array[$+Z];return this}set(J,Q=0){return this.array.set(J,Q),this}clone(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};if(this.array.buffer._uuid===void 0)this.array.buffer._uuid=e8();if(J.arrayBuffers[this.array.buffer._uuid]===void 0)J.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer;let Q=new this.array.constructor(J.arrayBuffers[this.array.buffer._uuid]),$=new this.constructor(Q,this.stride);return $.setUsage(this.usage),$}onUpload(J){return this.onUploadCallback=J,this}toJSON(J){if(J.arrayBuffers===void 0)J.arrayBuffers={};if(this.array.buffer._uuid===void 0)this.array.buffer._uuid=e8();if(J.arrayBuffers[this.array.buffer._uuid]===void 0)J.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer));return{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}var b8=new T;class eJ{constructor(J,Q,$,Z=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=J,this.itemSize=Q,this.offset=$,this.normalized=Z}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(J){this.data.needsUpdate=J}applyMatrix4(J){for(let Q=0,$=this.data.count;Q<$;Q++)b8.fromBufferAttribute(this,Q),b8.applyMatrix4(J),this.setXYZ(Q,b8.x,b8.y,b8.z);return this}applyNormalMatrix(J){for(let Q=0,$=this.count;Q<$;Q++)b8.fromBufferAttribute(this,Q),b8.applyNormalMatrix(J),this.setXYZ(Q,b8.x,b8.y,b8.z);return this}transformDirection(J){for(let Q=0,$=this.count;Q<$;Q++)b8.fromBufferAttribute(this,Q),b8.transformDirection(J),this.setXYZ(Q,b8.x,b8.y,b8.z);return this}getComponent(J,Q){let $=this.array[J*this.data.stride+this.offset+Q];if(this.normalized)$=U9($,this.array);return $}setComponent(J,Q,$){if(this.normalized)$=W8($,this.array);return this.data.array[J*this.data.stride+this.offset+Q]=$,this}setX(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.data.array[J*this.data.stride+this.offset]=Q,this}setY(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.data.array[J*this.data.stride+this.offset+1]=Q,this}setZ(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.data.array[J*this.data.stride+this.offset+2]=Q,this}setW(J,Q){if(this.normalized)Q=W8(Q,this.array);return this.data.array[J*this.data.stride+this.offset+3]=Q,this}getX(J){let Q=this.data.array[J*this.data.stride+this.offset];if(this.normalized)Q=U9(Q,this.array);return Q}getY(J){let Q=this.data.array[J*this.data.stride+this.offset+1];if(this.normalized)Q=U9(Q,this.array);return Q}getZ(J){let Q=this.data.array[J*this.data.stride+this.offset+2];if(this.normalized)Q=U9(Q,this.array);return Q}getW(J){let Q=this.data.array[J*this.data.stride+this.offset+3];if(this.normalized)Q=U9(Q,this.array);return Q}setXY(J,Q,$){if(J=J*this.data.stride+this.offset,this.normalized)Q=W8(Q,this.array),$=W8($,this.array);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this}setXYZ(J,Q,$,Z){if(J=J*this.data.stride+this.offset,this.normalized)Q=W8(Q,this.array),$=W8($,this.array),Z=W8(Z,this.array);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=Z,this}setXYZW(J,Q,$,Z,W){if(J=J*this.data.stride+this.offset,this.normalized)Q=W8(Q,this.array),$=W8($,this.array),Z=W8(Z,this.array),W=W8(W,this.array);return this.data.array[J+0]=Q,this.data.array[J+1]=$,this.data.array[J+2]=Z,this.data.array[J+3]=W,this}clone(J){if(J===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let Z=$*this.data.stride+this.offset;for(let W=0;W<this.itemSize;W++)Q.push(this.data.array[Z+W])}return new V8(new this.array.constructor(Q),this.itemSize,this.normalized)}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.clone(J);return new eJ(J.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}}toJSON(J){if(J===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let Q=[];for(let $=0;$<this.count;$++){let Z=$*this.data.stride+this.offset;for(let W=0;W<this.itemSize;W++)Q.push(this.data.array[Z+W])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:Q,normalized:this.normalized}}else{if(J.interleavedBuffers===void 0)J.interleavedBuffers={};if(J.interleavedBuffers[this.data.uuid]===void 0)J.interleavedBuffers[this.data.uuid]=this.data.toJSON(J);return{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}}var fW=new T,hW=new $8,xW=new $8,fU=new T,gW=new g0,w7=new T,K$=new o8,pW=new g0,G$=new FJ;class EQ extends j0{constructor(J,Q){super(J,Q);this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode="attached",this.bindMatrix=new g0,this.bindMatrixInverse=new g0,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let J=this.geometry;if(this.boundingBox===null)this.boundingBox=new E8;this.boundingBox.makeEmpty();let Q=J.getAttribute("position");for(let $=0;$<Q.count;$++)this.getVertexPosition($,w7),this.boundingBox.expandByPoint(w7)}computeBoundingSphere(){let J=this.geometry;if(this.boundingSphere===null)this.boundingSphere=new o8;this.boundingSphere.makeEmpty();let Q=J.getAttribute("position");for(let $=0;$<Q.count;$++)this.getVertexPosition($,w7),this.boundingSphere.expandByPoint(w7)}copy(J,Q){if(super.copy(J,Q),this.bindMode=J.bindMode,this.bindMatrix.copy(J.bindMatrix),this.bindMatrixInverse.copy(J.bindMatrixInverse),this.skeleton=J.skeleton,J.boundingBox!==null)this.boundingBox=J.boundingBox.clone();if(J.boundingSphere!==null)this.boundingSphere=J.boundingSphere.clone();return this}raycast(J,Q){let $=this.material,Z=this.matrixWorld;if($===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(K$.copy(this.boundingSphere),K$.applyMatrix4(Z),J.ray.intersectsSphere(K$)===!1)return;if(pW.copy(Z).invert(),G$.copy(J.ray).applyMatrix4(pW),this.boundingBox!==null){if(G$.intersectsBox(this.boundingBox)===!1)return}this._computeIntersections(J,Q,G$)}getVertexPosition(J,Q){return super.getVertexPosition(J,Q),this.applyBoneTransform(J,Q),Q}bind(J,Q){if(this.skeleton=J,Q===void 0)this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),Q=this.matrixWorld;this.bindMatrix.copy(Q),this.bindMatrixInverse.copy(Q).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let J=new $8,Q=this.geometry.attributes.skinWeight;for(let $=0,Z=Q.count;$<Z;$++){J.fromBufferAttribute(Q,$);let W=1/J.manhattanLength();if(W!==1/0)J.multiplyScalar(W);else J.set(1,0,0,0);Q.setXYZW($,J.x,J.y,J.z,J.w)}}updateMatrixWorld(J){if(super.updateMatrixWorld(J),this.bindMode==="attached")this.bindMatrixInverse.copy(this.matrixWorld).invert();else if(this.bindMode==="detached")this.bindMatrixInverse.copy(this.bindMatrix).invert();else console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(J,Q){let $=this.skeleton,Z=this.geometry;hW.fromBufferAttribute(Z.attributes.skinIndex,J),xW.fromBufferAttribute(Z.attributes.skinWeight,J),fW.copy(Q).applyMatrix4(this.bindMatrix),Q.set(0,0,0);for(let W=0;W<4;W++){let Y=xW.getComponent(W);if(Y!==0){let X=hW.getComponent(W);gW.multiplyMatrices($.bones[X].matrixWorld,$.boneInverses[X]),Q.addScaledVector(fU.copy(fW).applyMatrix4(gW),Y)}}return Q.applyMatrix4(this.bindMatrixInverse)}}class u6 extends G8{constructor(){super();this.isBone=!0,this.type="Bone"}}class NQ extends k8{constructor(J=null,Q=1,$=1,Z,W,Y,X,H,U=1003,K=1003,G,E){super(null,Y,X,H,U,K,Z,W,G,E);this.isDataTexture=!0,this.image={data:J,width:Q,height:$},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}var lW=new g0,hU=new g0;class c6{constructor(J=[],Q=[]){this.uuid=e8(),this.bones=J.slice(0),this.boneInverses=Q,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let J=this.bones,Q=this.boneInverses;if(this.boneMatrices=new Float32Array(J.length*16),Q.length===0)this.calculateInverses();else if(J.length!==Q.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let $=0,Z=this.bones.length;$<Z;$++)this.boneInverses.push(new g0)}}calculateInverses(){this.boneInverses.length=0;for(let J=0,Q=this.bones.length;J<Q;J++){let $=new g0;if(this.bones[J])$.copy(this.bones[J].matrixWorld).invert();this.boneInverses.push($)}}pose(){for(let J=0,Q=this.bones.length;J<Q;J++){let $=this.bones[J];if($)$.matrixWorld.copy(this.boneInverses[J]).invert()}for(let J=0,Q=this.bones.length;J<Q;J++){let $=this.bones[J];if($){if($.parent&&$.parent.isBone)$.matrix.copy($.parent.matrixWorld).invert(),$.matrix.multiply($.matrixWorld);else $.matrix.copy($.matrixWorld);$.matrix.decompose($.position,$.quaternion,$.scale)}}}update(){let J=this.bones,Q=this.boneInverses,$=this.boneMatrices,Z=this.boneTexture;for(let W=0,Y=J.length;W<Y;W++){let X=J[W]?J[W].matrixWorld:hU;lW.multiplyMatrices(X,Q[W]),lW.toArray($,W*16)}if(Z!==null)Z.needsUpdate=!0}clone(){return new c6(this.bones,this.boneInverses)}computeBoneTexture(){let J=Math.sqrt(this.bones.length*4);J=Math.ceil(J/4)*4,J=Math.max(J,4);let Q=new Float32Array(J*J*4);Q.set(this.boneMatrices);let $=new NQ(Q,J,J,1023,1015);return $.needsUpdate=!0,this.boneMatrices=Q,this.boneTexture=$,this}getBoneByName(J){for(let Q=0,$=this.bones.length;Q<$;Q++){let Z=this.bones[Q];if(Z.name===J)return Z}return}dispose(){if(this.boneTexture!==null)this.boneTexture.dispose(),this.boneTexture=null}fromJSON(J,Q){this.uuid=J.uuid;for(let $=0,Z=J.bones.length;$<Z;$++){let W=J.bones[$],Y=Q[W];if(Y===void 0)console.warn("THREE.Skeleton: No bone found with UUID:",W),Y=new u6;this.bones.push(Y),this.boneInverses.push(new g0().fromArray(J.boneInverses[$]))}return this.init(),this}toJSON(){let J={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};J.uuid=this.uuid;let Q=this.bones,$=this.boneInverses;for(let Z=0,W=Q.length;Z<W;Z++){let Y=Q[Z];J.bones.push(Y.uuid);let X=$[Z];J.boneInverses.push(X.toArray())}return J}}class GJ extends V8{constructor(J,Q,$,Z=1){super(J,Q,$);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=Z}copy(J){return super.copy(J),this.meshPerAttribute=J.meshPerAttribute,this}toJSON(){let J=super.toJSON();return J.meshPerAttribute=this.meshPerAttribute,J.isInstancedBufferAttribute=!0,J}}var pJ=new g0,mW=new g0,T7=[],dW=new E8,xU=new g0,z6=new j0,V6=new o8;class J6 extends j0{constructor(J,Q,$){super(J,Q);this.isInstancedMesh=!0,this.instanceMatrix=new GJ(new Float32Array($*16),16),this.instanceColor=null,this.morphTexture=null,this.count=$,this.boundingBox=null,this.boundingSphere=null;for(let Z=0;Z<$;Z++)this.setMatrixAt(Z,xU)}computeBoundingBox(){let J=this.geometry,Q=this.count;if(this.boundingBox===null)this.boundingBox=new E8;if(J.boundingBox===null)J.computeBoundingBox();this.boundingBox.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,pJ),dW.copy(J.boundingBox).applyMatrix4(pJ),this.boundingBox.union(dW)}computeBoundingSphere(){let J=this.geometry,Q=this.count;if(this.boundingSphere===null)this.boundingSphere=new o8;if(J.boundingSphere===null)J.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let $=0;$<Q;$++)this.getMatrixAt($,pJ),V6.copy(J.boundingSphere).applyMatrix4(pJ),this.boundingSphere.union(V6)}copy(J,Q){if(super.copy(J,Q),this.instanceMatrix.copy(J.instanceMatrix),J.morphTexture!==null)this.morphTexture=J.morphTexture.clone();if(J.instanceColor!==null)this.instanceColor=J.instanceColor.clone();if(this.count=J.count,J.boundingBox!==null)this.boundingBox=J.boundingBox.clone();if(J.boundingSphere!==null)this.boundingSphere=J.boundingSphere.clone();return this}getColorAt(J,Q){Q.fromArray(this.instanceColor.array,J*3)}getMatrixAt(J,Q){Q.fromArray(this.instanceMatrix.array,J*16)}getMorphAt(J,Q){let $=Q.morphTargetInfluences,Z=this.morphTexture.source.data.data,W=$.length+1,Y=J*W+1;for(let X=0;X<$.length;X++)$[X]=Z[Y+X]}raycast(J,Q){let $=this.matrixWorld,Z=this.count;if(z6.geometry=this.geometry,z6.material=this.material,z6.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(V6.copy(this.boundingSphere),V6.applyMatrix4($),J.ray.intersectsSphere(V6)===!1)return;for(let W=0;W<Z;W++){this.getMatrixAt(W,pJ),mW.multiplyMatrices($,pJ),z6.matrixWorld=mW,z6.raycast(J,T7);for(let Y=0,X=T7.length;Y<X;Y++){let H=T7[Y];H.instanceId=W,H.object=this,Q.push(H)}T7.length=0}}setColorAt(J,Q){if(this.instanceColor===null)this.instanceColor=new GJ(new Float32Array(this.instanceMatrix.count*3).fill(1),3);Q.toArray(this.instanceColor.array,J*3)}setMatrixAt(J,Q){Q.toArray(this.instanceMatrix.array,J*16)}setMorphAt(J,Q){let $=Q.morphTargetInfluences,Z=$.length+1;if(this.morphTexture===null)this.morphTexture=new NQ(new Float32Array(Z*this.count),Z,this.count,1028,1015);let W=this.morphTexture.source.data.data,Y=0;for(let U=0;U<$.length;U++)Y+=$[U];let X=this.geometry.morphTargetsRelative?1:1-Y,H=Z*J;W[H]=X,W.set($,H+1)}updateMorphTargets(){}dispose(){if(this.dispatchEvent({type:"dispose"}),this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var E$=new T,gU=new T,pU=new s0;class s8{constructor(J=new T(1,0,0),Q=0){this.isPlane=!0,this.normal=J,this.constant=Q}set(J,Q){return this.normal.copy(J),this.constant=Q,this}setComponents(J,Q,$,Z){return this.normal.set(J,Q,$),this.constant=Z,this}setFromNormalAndCoplanarPoint(J,Q){return this.normal.copy(J),this.constant=-Q.dot(this.normal),this}setFromCoplanarPoints(J,Q,$){let Z=E$.subVectors($,Q).cross(gU.subVectors(J,Q)).normalize();return this.setFromNormalAndCoplanarPoint(Z,J),this}copy(J){return this.normal.copy(J.normal),this.constant=J.constant,this}normalize(){let J=1/this.normal.length();return this.normal.multiplyScalar(J),this.constant*=J,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(J){return this.normal.dot(J)+this.constant}distanceToSphere(J){return this.distanceToPoint(J.center)-J.radius}projectPoint(J,Q){return Q.copy(J).addScaledVector(this.normal,-this.distanceToPoint(J))}intersectLine(J,Q){let $=J.delta(E$),Z=this.normal.dot($);if(Z===0){if(this.distanceToPoint(J.start)===0)return Q.copy(J.start);return null}let W=-(J.start.dot(this.normal)+this.constant)/Z;if(W<0||W>1)return null;return Q.copy(J.start).addScaledVector($,W)}intersectsLine(J){let Q=this.distanceToPoint(J.start),$=this.distanceToPoint(J.end);return Q<0&&$>0||$<0&&Q>0}intersectsBox(J){return J.intersectsPlane(this)}intersectsSphere(J){return J.intersectsPlane(this)}coplanarPoint(J){return J.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(J,Q){let $=Q||pU.getNormalMatrix(J),Z=this.coplanarPoint(E$).applyMatrix4(J),W=this.normal.applyMatrix3($).normalize();return this.constant=-Z.dot(W),this}translate(J){return this.constant-=J.dot(this.normal),this}equals(J){return J.normal.equals(this.normal)&&J.constant===this.constant}clone(){return new this.constructor().copy(this)}}var UJ=new o8,lU=new K0(0.5,0.5),A7=new T;class n6{constructor(J=new s8,Q=new s8,$=new s8,Z=new s8,W=new s8,Y=new s8){this.planes=[J,Q,$,Z,W,Y]}set(J,Q,$,Z,W,Y){let X=this.planes;return X[0].copy(J),X[1].copy(Q),X[2].copy($),X[3].copy(Z),X[4].copy(W),X[5].copy(Y),this}copy(J){let Q=this.planes;for(let $=0;$<6;$++)Q[$].copy(J.planes[$]);return this}setFromProjectionMatrix(J,Q=2000,$=!1){let Z=this.planes,W=J.elements,Y=W[0],X=W[1],H=W[2],U=W[3],K=W[4],G=W[5],E=W[6],N=W[7],F=W[8],M=W[9],R=W[10],O=W[11],q=W[12],C=W[13],k=W[14],z=W[15];if(Z[0].setComponents(U-Y,N-K,O-F,z-q).normalize(),Z[1].setComponents(U+Y,N+K,O+F,z+q).normalize(),Z[2].setComponents(U+X,N+G,O+M,z+C).normalize(),Z[3].setComponents(U-X,N-G,O-M,z-C).normalize(),$)Z[4].setComponents(H,E,R,k).normalize(),Z[5].setComponents(U-H,N-E,O-R,z-k).normalize();else if(Z[4].setComponents(U-H,N-E,O-R,z-k).normalize(),Q===2000)Z[5].setComponents(U+H,N+E,O+R,z+k).normalize();else if(Q===2001)Z[5].setComponents(H,E,R,k).normalize();else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+Q);return this}intersectsObject(J){if(J.boundingSphere!==void 0){if(J.boundingSphere===null)J.computeBoundingSphere();UJ.copy(J.boundingSphere).applyMatrix4(J.matrixWorld)}else{let Q=J.geometry;if(Q.boundingSphere===null)Q.computeBoundingSphere();UJ.copy(Q.boundingSphere).applyMatrix4(J.matrixWorld)}return this.intersectsSphere(UJ)}intersectsSprite(J){UJ.center.set(0,0,0);let Q=lU.distanceTo(J.center);return UJ.radius=0.7071067811865476+Q,UJ.applyMatrix4(J.matrixWorld),this.intersectsSphere(UJ)}intersectsSphere(J){let Q=this.planes,$=J.center,Z=-J.radius;for(let W=0;W<6;W++)if(Q[W].distanceToPoint($)<Z)return!1;return!0}intersectsBox(J){let Q=this.planes;for(let $=0;$<6;$++){let Z=Q[$];if(A7.x=Z.normal.x>0?J.max.x:J.min.x,A7.y=Z.normal.y>0?J.max.y:J.min.y,A7.z=Z.normal.z>0?J.max.z:J.min.z,Z.distanceToPoint(A7)<0)return!1}return!0}containsPoint(J){let Q=this.planes;for(let $=0;$<6;$++)if(Q[$].distanceToPoint(J)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class s6 extends m8{constructor(J){super();this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new d0(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.linewidth=J.linewidth,this.linecap=J.linecap,this.linejoin=J.linejoin,this.fog=J.fog,this}}var g7=new T,p7=new T,uW=new g0,B6=new FJ,S7=new o8,N$=new T,cW=new T;class Q6 extends G8{constructor(J=new w8,Q=new s6){super();this.isLine=!0,this.type="Line",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(J,Q){return super.copy(J,Q),this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}computeLineDistances(){let J=this.geometry;if(J.index===null){let Q=J.attributes.position,$=[0];for(let Z=1,W=Q.count;Z<W;Z++)g7.fromBufferAttribute(Q,Z-1),p7.fromBufferAttribute(Q,Z),$[Z]=$[Z-1],$[Z]+=g7.distanceTo(p7);J.setAttribute("lineDistance",new O8($,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(J,Q){let $=this.geometry,Z=this.matrixWorld,W=J.params.Line.threshold,Y=$.drawRange;if($.boundingSphere===null)$.computeBoundingSphere();if(S7.copy($.boundingSphere),S7.applyMatrix4(Z),S7.radius+=W,J.ray.intersectsSphere(S7)===!1)return;uW.copy(Z).invert(),B6.copy(J.ray).applyMatrix4(uW);let X=W/((this.scale.x+this.scale.y+this.scale.z)/3),H=X*X,U=this.isLineSegments?2:1,K=$.index,E=$.attributes.position;if(K!==null){let N=Math.max(0,Y.start),F=Math.min(K.count,Y.start+Y.count);for(let M=N,R=F-1;M<R;M+=U){let O=K.getX(M),q=K.getX(M+1),C=j7(this,J,B6,H,O,q,M);if(C)Q.push(C)}if(this.isLineLoop){let M=K.getX(F-1),R=K.getX(N),O=j7(this,J,B6,H,M,R,F-1);if(O)Q.push(O)}}else{let N=Math.max(0,Y.start),F=Math.min(E.count,Y.start+Y.count);for(let M=N,R=F-1;M<R;M+=U){let O=j7(this,J,B6,H,M,M+1,M);if(O)Q.push(O)}if(this.isLineLoop){let M=j7(this,J,B6,H,F-1,N,F-1);if(M)Q.push(M)}}}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let Z=Q[$[0]];if(Z!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let W=0,Y=Z.length;W<Y;W++){let X=Z[W].name||String(W);this.morphTargetInfluences.push(0),this.morphTargetDictionary[X]=W}}}}}function j7(J,Q,$,Z,W,Y,X){let H=J.geometry.attributes.position;if(g7.fromBufferAttribute(H,W),p7.fromBufferAttribute(H,Y),$.distanceSqToSegment(g7,p7,N$,cW)>Z)return;N$.applyMatrix4(J.matrixWorld);let K=Q.ray.origin.distanceTo(N$);if(K<Q.near||K>Q.far)return;return{distance:K,point:cW.clone().applyMatrix4(J.matrixWorld),index:X,face:null,faceIndex:null,barycoord:null,object:J}}var nW=new T,sW=new T;class qQ extends Q6{constructor(J,Q){super(J,Q);this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let J=this.geometry;if(J.index===null){let Q=J.attributes.position,$=[];for(let Z=0,W=Q.count;Z<W;Z+=2)nW.fromBufferAttribute(Q,Z),sW.fromBufferAttribute(Q,Z+1),$[Z]=Z===0?0:$[Z-1],$[Z+1]=$[Z]+nW.distanceTo(sW);J.setAttribute("lineDistance",new O8($,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class OQ extends Q6{constructor(J,Q){super(J,Q);this.isLineLoop=!0,this.type="LineLoop"}}class o6 extends m8{constructor(J){super();this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new d0(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.alphaMap=J.alphaMap,this.size=J.size,this.sizeAttenuation=J.sizeAttenuation,this.fog=J.fog,this}}var oW=new g0,D$=new FJ,y7=new o8,v7=new T;class FQ extends G8{constructor(J=new w8,Q=new o6){super();this.isPoints=!0,this.type="Points",this.geometry=J,this.material=Q,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(J,Q){return super.copy(J,Q),this.material=Array.isArray(J.material)?J.material.slice():J.material,this.geometry=J.geometry,this}raycast(J,Q){let $=this.geometry,Z=this.matrixWorld,W=J.params.Points.threshold,Y=$.drawRange;if($.boundingSphere===null)$.computeBoundingSphere();if(y7.copy($.boundingSphere),y7.applyMatrix4(Z),y7.radius+=W,J.ray.intersectsSphere(y7)===!1)return;oW.copy(Z).invert(),D$.copy(J.ray).applyMatrix4(oW);let X=W/((this.scale.x+this.scale.y+this.scale.z)/3),H=X*X,U=$.index,G=$.attributes.position;if(U!==null){let E=Math.max(0,Y.start),N=Math.min(U.count,Y.start+Y.count);for(let F=E,M=N;F<M;F++){let R=U.getX(F);v7.fromBufferAttribute(G,R),iW(v7,R,H,Z,J,Q,this)}}else{let E=Math.max(0,Y.start),N=Math.min(G.count,Y.start+Y.count);for(let F=E,M=N;F<M;F++)v7.fromBufferAttribute(G,F),iW(v7,F,H,Z,J,Q,this)}}updateMorphTargets(){let Q=this.geometry.morphAttributes,$=Object.keys(Q);if($.length>0){let Z=Q[$[0]];if(Z!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let W=0,Y=Z.length;W<Y;W++){let X=Z[W].name||String(W);this.morphTargetInfluences.push(0),this.morphTargetDictionary[X]=W}}}}}function iW(J,Q,$,Z,W,Y,X){let H=D$.distanceSqToPoint(J);if(H<$){let U=new T;D$.closestPointToPoint(J,U),U.applyMatrix4(Z);let K=W.ray.origin.distanceTo(U);if(K<W.near||K>W.far)return;Y.push({distance:K,distanceToRay:Math.sqrt(H),point:U,index:Q,face:null,faceIndex:null,barycoord:null,object:X})}}class $6 extends k8{constructor(J,Q,$,Z,W,Y,X,H,U){super(J,Q,$,Z,W,Y,X,H,U);this.isCanvasTexture=!0,this.needsUpdate=!0}}class RQ extends k8{constructor(J,Q,$=1014,Z,W,Y,X=1003,H=1003,U,K=1026,G=1){if(K!==1026&&K!==1027)throw Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let E={width:J,height:Q,depth:G};super(E,Z,W,Y,X,H,K,$,U);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(J){return super.copy(J),this.source=new p6(Object.assign({},J.image)),this.compareFunction=J.compareFunction,this}toJSON(J){let Q=super.toJSON(J);if(this.compareFunction!==null)Q.compareFunction=this.compareFunction;return Q}}class MQ extends k8{constructor(J=null){super();this.sourceTexture=J,this.isExternalTexture=!0}copy(J){return super.copy(J),this.sourceTexture=J.sourceTexture,this}}class y9 extends w8{constructor(J=1,Q=32,$=0,Z=Math.PI*2){super();this.type="CircleGeometry",this.parameters={radius:J,segments:Q,thetaStart:$,thetaLength:Z},Q=Math.max(3,Q);let W=[],Y=[],X=[],H=[],U=new T,K=new K0;Y.push(0,0,0),X.push(0,0,1),H.push(0.5,0.5);for(let G=0,E=3;G<=Q;G++,E+=3){let N=$+G/Q*Z;U.x=J*Math.cos(N),U.y=J*Math.sin(N),Y.push(U.x,U.y,U.z),X.push(0,0,1),K.x=(Y[E]/J+1)/2,K.y=(Y[E+1]/J+1)/2,H.push(K.x,K.y)}for(let G=1;G<=Q;G++)W.push(G,G+1,0);this.setIndex(W),this.setAttribute("position",new O8(Y,3)),this.setAttribute("normal",new O8(X,3)),this.setAttribute("uv",new O8(H,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new y9(J.radius,J.segments,J.thetaStart,J.thetaLength)}}class a9 extends w8{constructor(J=1,Q=1,$=1,Z=32,W=1,Y=!1,X=0,H=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:J,radiusBottom:Q,height:$,radialSegments:Z,heightSegments:W,openEnded:Y,thetaStart:X,thetaLength:H};let U=this;Z=Math.floor(Z),W=Math.floor(W);let K=[],G=[],E=[],N=[],F=0,M=[],R=$/2,O=0;if(q(),Y===!1){if(J>0)C(!0);if(Q>0)C(!1)}this.setIndex(K),this.setAttribute("position",new O8(G,3)),this.setAttribute("normal",new O8(E,3)),this.setAttribute("uv",new O8(N,2));function q(){let k=new T,z=new T,S=0,I=(Q-J)/$;for(let w=0;w<=W;w++){let b=[],V=w/W,L=V*(Q-J)+J;for(let _=0;_<=Z;_++){let f=_/Z,d=f*H+X,h=Math.sin(d),o=Math.cos(d);z.x=L*h,z.y=-V*$+R,z.z=L*o,G.push(z.x,z.y,z.z),k.set(h,I,o).normalize(),E.push(k.x,k.y,k.z),N.push(f,1-V),b.push(F++)}M.push(b)}for(let w=0;w<Z;w++)for(let b=0;b<W;b++){let V=M[b][w],L=M[b+1][w],_=M[b+1][w+1],f=M[b][w+1];if(J>0||b!==0)K.push(V,L,f),S+=3;if(Q>0||b!==W-1)K.push(L,_,f),S+=3}U.addGroup(O,S,0),O+=S}function C(k){let z=F,S=new K0,I=new T,w=0,b=k===!0?J:Q,V=k===!0?1:-1;for(let _=1;_<=Z;_++)G.push(0,R*V,0),E.push(0,V,0),N.push(0.5,0.5),F++;let L=F;for(let _=0;_<=Z;_++){let d=_/Z*H+X,h=Math.cos(d),o=Math.sin(d);I.x=b*o,I.y=R*V,I.z=b*h,G.push(I.x,I.y,I.z),E.push(0,V,0),S.x=h*0.5+0.5,S.y=o*0.5*V+0.5,N.push(S.x,S.y),F++}for(let _=0;_<Z;_++){let f=z+_,d=L+_;if(k===!0)K.push(d,d+1,f);else K.push(d+1,d,f);w+=3}U.addGroup(O,w,k===!0?1:2),O+=w}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new a9(J.radiusTop,J.radiusBottom,J.height,J.radialSegments,J.heightSegments,J.openEnded,J.thetaStart,J.thetaLength)}}class $9{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(J,Q){let $=this.getUtoTmapping(J);return this.getPoint($,Q)}getPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));return Q}getSpacedPoints(J=5){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPointAt($/J));return Q}getLength(){let J=this.getLengths();return J[J.length-1]}getLengths(J=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===J+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let Q=[],$,Z=this.getPoint(0),W=0;Q.push(0);for(let Y=1;Y<=J;Y++)$=this.getPoint(Y/J),W+=$.distanceTo(Z),Q.push(W),Z=$;return this.cacheArcLengths=Q,Q}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(J,Q=null){let $=this.getLengths(),Z=0,W=$.length,Y;if(Q)Y=Q;else Y=J*$[W-1];let X=0,H=W-1,U;while(X<=H)if(Z=Math.floor(X+(H-X)/2),U=$[Z]-Y,U<0)X=Z+1;else if(U>0)H=Z-1;else{H=Z;break}if(Z=H,$[Z]===Y)return Z/(W-1);let K=$[Z],E=$[Z+1]-K,N=(Y-K)/E;return(Z+N)/(W-1)}getTangent(J,Q){let Z=J-0.0001,W=J+0.0001;if(Z<0)Z=0;if(W>1)W=1;let Y=this.getPoint(Z),X=this.getPoint(W),H=Q||(Y.isVector2?new K0:new T);return H.copy(X).sub(Y).normalize(),H}getTangentAt(J,Q){let $=this.getUtoTmapping(J);return this.getTangent($,Q)}computeFrenetFrames(J,Q=!1){let $=new T,Z=[],W=[],Y=[],X=new T,H=new g0;for(let N=0;N<=J;N++){let F=N/J;Z[N]=this.getTangentAt(F,new T)}W[0]=new T,Y[0]=new T;let U=Number.MAX_VALUE,K=Math.abs(Z[0].x),G=Math.abs(Z[0].y),E=Math.abs(Z[0].z);if(K<=U)U=K,$.set(1,0,0);if(G<=U)U=G,$.set(0,1,0);if(E<=U)$.set(0,0,1);X.crossVectors(Z[0],$).normalize(),W[0].crossVectors(Z[0],X),Y[0].crossVectors(Z[0],W[0]);for(let N=1;N<=J;N++){if(W[N]=W[N-1].clone(),Y[N]=Y[N-1].clone(),X.crossVectors(Z[N-1],Z[N]),X.length()>Number.EPSILON){X.normalize();let F=Math.acos(a0(Z[N-1].dot(Z[N]),-1,1));W[N].applyMatrix4(H.makeRotationAxis(X,F))}Y[N].crossVectors(Z[N],W[N])}if(Q===!0){let N=Math.acos(a0(W[0].dot(W[J]),-1,1));if(N/=J,Z[0].dot(X.crossVectors(W[0],W[J]))>0)N=-N;for(let F=1;F<=J;F++)W[F].applyMatrix4(H.makeRotationAxis(Z[F],N*F)),Y[F].crossVectors(Z[F],W[F])}return{tangents:Z,normals:W,binormals:Y}}clone(){return new this.constructor().copy(this)}copy(J){return this.arcLengthDivisions=J.arcLengthDivisions,this}toJSON(){let J={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return J.arcLengthDivisions=this.arcLengthDivisions,J.type=this.type,J}fromJSON(J){return this.arcLengthDivisions=J.arcLengthDivisions,this}}class i6 extends $9{constructor(J=0,Q=0,$=1,Z=1,W=0,Y=Math.PI*2,X=!1,H=0){super();this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=J,this.aY=Q,this.xRadius=$,this.yRadius=Z,this.aStartAngle=W,this.aEndAngle=Y,this.aClockwise=X,this.aRotation=H}getPoint(J,Q=new K0){let $=Q,Z=Math.PI*2,W=this.aEndAngle-this.aStartAngle,Y=Math.abs(W)<Number.EPSILON;while(W<0)W+=Z;while(W>Z)W-=Z;if(W<Number.EPSILON)if(Y)W=0;else W=Z;if(this.aClockwise===!0&&!Y)if(W===Z)W=-Z;else W=W-Z;let X=this.aStartAngle+J*W,H=this.aX+this.xRadius*Math.cos(X),U=this.aY+this.yRadius*Math.sin(X);if(this.aRotation!==0){let K=Math.cos(this.aRotation),G=Math.sin(this.aRotation),E=H-this.aX,N=U-this.aY;H=E*K-N*G+this.aX,U=E*G+N*K+this.aY}return $.set(H,U)}copy(J){return super.copy(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}toJSON(){let J=super.toJSON();return J.aX=this.aX,J.aY=this.aY,J.xRadius=this.xRadius,J.yRadius=this.yRadius,J.aStartAngle=this.aStartAngle,J.aEndAngle=this.aEndAngle,J.aClockwise=this.aClockwise,J.aRotation=this.aRotation,J}fromJSON(J){return super.fromJSON(J),this.aX=J.aX,this.aY=J.aY,this.xRadius=J.xRadius,this.yRadius=J.yRadius,this.aStartAngle=J.aStartAngle,this.aEndAngle=J.aEndAngle,this.aClockwise=J.aClockwise,this.aRotation=J.aRotation,this}}class CZ extends i6{constructor(J,Q,$,Z,W,Y){super(J,Q,$,$,Z,W,Y);this.isArcCurve=!0,this.type="ArcCurve"}}function _Z(){let J=0,Q=0,$=0,Z=0;function W(Y,X,H,U){J=Y,Q=H,$=-3*Y+3*X-2*H-U,Z=2*Y-2*X+H+U}return{initCatmullRom:function(Y,X,H,U,K){W(X,H,K*(H-Y),K*(U-X))},initNonuniformCatmullRom:function(Y,X,H,U,K,G,E){let N=(X-Y)/K-(H-Y)/(K+G)+(H-X)/G,F=(H-X)/G-(U-X)/(G+E)+(U-H)/E;N*=G,F*=G,W(X,H,N,F)},calc:function(Y){let X=Y*Y,H=X*Y;return J+Q*Y+$*X+Z*H}}}var b7=new T,q$=new _Z,O$=new _Z,F$=new _Z;class IZ extends $9{constructor(J=[],Q=!1,$="centripetal",Z=0.5){super();this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=J,this.closed=Q,this.curveType=$,this.tension=Z}getPoint(J,Q=new T){let $=Q,Z=this.points,W=Z.length,Y=(W-(this.closed?0:1))*J,X=Math.floor(Y),H=Y-X;if(this.closed)X+=X>0?0:(Math.floor(Math.abs(X)/W)+1)*W;else if(H===0&&X===W-1)X=W-2,H=1;let U,K;if(this.closed||X>0)U=Z[(X-1)%W];else b7.subVectors(Z[0],Z[1]).add(Z[0]),U=b7;let G=Z[X%W],E=Z[(X+1)%W];if(this.closed||X+2<W)K=Z[(X+2)%W];else b7.subVectors(Z[W-1],Z[W-2]).add(Z[W-1]),K=b7;if(this.curveType==="centripetal"||this.curveType==="chordal"){let N=this.curveType==="chordal"?0.5:0.25,F=Math.pow(U.distanceToSquared(G),N),M=Math.pow(G.distanceToSquared(E),N),R=Math.pow(E.distanceToSquared(K),N);if(M<0.0001)M=1;if(F<0.0001)F=M;if(R<0.0001)R=M;q$.initNonuniformCatmullRom(U.x,G.x,E.x,K.x,F,M,R),O$.initNonuniformCatmullRom(U.y,G.y,E.y,K.y,F,M,R),F$.initNonuniformCatmullRom(U.z,G.z,E.z,K.z,F,M,R)}else if(this.curveType==="catmullrom")q$.initCatmullRom(U.x,G.x,E.x,K.x,this.tension),O$.initCatmullRom(U.y,G.y,E.y,K.y,this.tension),F$.initCatmullRom(U.z,G.z,E.z,K.z,this.tension);return $.set(q$.calc(H),O$.calc(H),F$.calc(H)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(Z.clone())}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let Z=this.points[Q];J.points.push(Z.toArray())}return J.closed=this.closed,J.curveType=this.curveType,J.tension=this.tension,J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(new T().fromArray(Z))}return this.closed=J.closed,this.curveType=J.curveType,this.tension=J.tension,this}}function aW(J,Q,$,Z,W){let Y=(Z-Q)*0.5,X=(W-$)*0.5,H=J*J,U=J*H;return(2*$-2*Z+Y+X)*U+(-3*$+3*Z-2*Y-X)*H+Y*J+$}function mU(J,Q){let $=1-J;return $*$*Q}function dU(J,Q){return 2*(1-J)*J*Q}function uU(J,Q){return J*J*Q}function w6(J,Q,$,Z){return mU(J,Q)+dU(J,$)+uU(J,Z)}function cU(J,Q){let $=1-J;return $*$*$*Q}function nU(J,Q){let $=1-J;return 3*$*$*J*Q}function sU(J,Q){return 3*(1-J)*J*J*Q}function oU(J,Q){return J*J*J*Q}function T6(J,Q,$,Z,W){return cU(J,Q)+nU(J,$)+sU(J,Z)+oU(J,W)}class kQ extends $9{constructor(J=new K0,Q=new K0,$=new K0,Z=new K0){super();this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=J,this.v1=Q,this.v2=$,this.v3=Z}getPoint(J,Q=new K0){let $=Q,Z=this.v0,W=this.v1,Y=this.v2,X=this.v3;return $.set(T6(J,Z.x,W.x,Y.x,X.x),T6(J,Z.y,W.y,Y.y,X.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class PZ extends $9{constructor(J=new T,Q=new T,$=new T,Z=new T){super();this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=J,this.v1=Q,this.v2=$,this.v3=Z}getPoint(J,Q=new T){let $=Q,Z=this.v0,W=this.v1,Y=this.v2,X=this.v3;return $.set(T6(J,Z.x,W.x,Y.x,X.x),T6(J,Z.y,W.y,Y.y,X.y),T6(J,Z.z,W.z,Y.z,X.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this.v3.copy(J.v3),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J.v3=this.v3.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this.v3.fromArray(J.v3),this}}class DQ extends $9{constructor(J=new K0,Q=new K0){super();this.isLineCurve=!0,this.type="LineCurve",this.v1=J,this.v2=Q}getPoint(J,Q=new K0){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new K0){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class wZ extends $9{constructor(J=new T,Q=new T){super();this.isLineCurve3=!0,this.type="LineCurve3",this.v1=J,this.v2=Q}getPoint(J,Q=new T){let $=Q;if(J===1)$.copy(this.v2);else $.copy(this.v2).sub(this.v1),$.multiplyScalar(J).add(this.v1);return $}getPointAt(J,Q){return this.getPoint(J,Q)}getTangent(J,Q=new T){return Q.subVectors(this.v2,this.v1).normalize()}getTangentAt(J,Q){return this.getTangent(J,Q)}copy(J){return super.copy(J),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class LQ extends $9{constructor(J=new K0,Q=new K0,$=new K0){super();this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new K0){let $=Q,Z=this.v0,W=this.v1,Y=this.v2;return $.set(w6(J,Z.x,W.x,Y.x),w6(J,Z.y,W.y,Y.y)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class TZ extends $9{constructor(J=new T,Q=new T,$=new T){super();this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=J,this.v1=Q,this.v2=$}getPoint(J,Q=new T){let $=Q,Z=this.v0,W=this.v1,Y=this.v2;return $.set(w6(J,Z.x,W.x,Y.x),w6(J,Z.y,W.y,Y.y),w6(J,Z.z,W.z,Y.z)),$}copy(J){return super.copy(J),this.v0.copy(J.v0),this.v1.copy(J.v1),this.v2.copy(J.v2),this}toJSON(){let J=super.toJSON();return J.v0=this.v0.toArray(),J.v1=this.v1.toArray(),J.v2=this.v2.toArray(),J}fromJSON(J){return super.fromJSON(J),this.v0.fromArray(J.v0),this.v1.fromArray(J.v1),this.v2.fromArray(J.v2),this}}class zQ extends $9{constructor(J=[]){super();this.isSplineCurve=!0,this.type="SplineCurve",this.points=J}getPoint(J,Q=new K0){let $=Q,Z=this.points,W=(Z.length-1)*J,Y=Math.floor(W),X=W-Y,H=Z[Y===0?Y:Y-1],U=Z[Y],K=Z[Y>Z.length-2?Z.length-1:Y+1],G=Z[Y>Z.length-3?Z.length-1:Y+2];return $.set(aW(X,H.x,U.x,K.x,G.x),aW(X,H.y,U.y,K.y,G.y)),$}copy(J){super.copy(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(Z.clone())}return this}toJSON(){let J=super.toJSON();J.points=[];for(let Q=0,$=this.points.length;Q<$;Q++){let Z=this.points[Q];J.points.push(Z.toArray())}return J}fromJSON(J){super.fromJSON(J),this.points=[];for(let Q=0,$=J.points.length;Q<$;Q++){let Z=J.points[Q];this.points.push(new K0().fromArray(Z))}return this}}var L$=Object.freeze({__proto__:null,ArcCurve:CZ,CatmullRomCurve3:IZ,CubicBezierCurve:kQ,CubicBezierCurve3:PZ,EllipseCurve:i6,LineCurve:DQ,LineCurve3:wZ,QuadraticBezierCurve:LQ,QuadraticBezierCurve3:TZ,SplineCurve:zQ});class AZ extends $9{constructor(){super();this.type="CurvePath",this.curves=[],this.autoClose=!1}add(J){this.curves.push(J)}closePath(){let J=this.curves[0].getPoint(0),Q=this.curves[this.curves.length-1].getPoint(1);if(!J.equals(Q)){let $=J.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new L$[$](Q,J))}return this}getPoint(J,Q){let $=J*this.getLength(),Z=this.getCurveLengths(),W=0;while(W<Z.length){if(Z[W]>=$){let Y=Z[W]-$,X=this.curves[W],H=X.getLength(),U=H===0?0:1-Y/H;return X.getPointAt(U,Q)}W++}return null}getLength(){let J=this.getCurveLengths();return J[J.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let J=[],Q=0;for(let $=0,Z=this.curves.length;$<Z;$++)Q+=this.curves[$].getLength(),J.push(Q);return this.cacheLengths=J,J}getSpacedPoints(J=40){let Q=[];for(let $=0;$<=J;$++)Q.push(this.getPoint($/J));if(this.autoClose)Q.push(Q[0]);return Q}getPoints(J=12){let Q=[],$;for(let Z=0,W=this.curves;Z<W.length;Z++){let Y=W[Z],X=Y.isEllipseCurve?J*2:Y.isLineCurve||Y.isLineCurve3?1:Y.isSplineCurve?J*Y.points.length:J,H=Y.getPoints(X);for(let U=0;U<H.length;U++){let K=H[U];if($&&$.equals(K))continue;Q.push(K),$=K}}if(this.autoClose&&Q.length>1&&!Q[Q.length-1].equals(Q[0]))Q.push(Q[0]);return Q}copy(J){super.copy(J),this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let Z=J.curves[Q];this.curves.push(Z.clone())}return this.autoClose=J.autoClose,this}toJSON(){let J=super.toJSON();J.autoClose=this.autoClose,J.curves=[];for(let Q=0,$=this.curves.length;Q<$;Q++){let Z=this.curves[Q];J.curves.push(Z.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.autoClose=J.autoClose,this.curves=[];for(let Q=0,$=J.curves.length;Q<$;Q++){let Z=J.curves[Q];this.curves.push(new L$[Z.type]().fromJSON(Z))}return this}}class l7 extends AZ{constructor(J){super();if(this.type="Path",this.currentPoint=new K0,J)this.setFromPoints(J)}setFromPoints(J){this.moveTo(J[0].x,J[0].y);for(let Q=1,$=J.length;Q<$;Q++)this.lineTo(J[Q].x,J[Q].y);return this}moveTo(J,Q){return this.currentPoint.set(J,Q),this}lineTo(J,Q){let $=new DQ(this.currentPoint.clone(),new K0(J,Q));return this.curves.push($),this.currentPoint.set(J,Q),this}quadraticCurveTo(J,Q,$,Z){let W=new LQ(this.currentPoint.clone(),new K0(J,Q),new K0($,Z));return this.curves.push(W),this.currentPoint.set($,Z),this}bezierCurveTo(J,Q,$,Z,W,Y){let X=new kQ(this.currentPoint.clone(),new K0(J,Q),new K0($,Z),new K0(W,Y));return this.curves.push(X),this.currentPoint.set(W,Y),this}splineThru(J){let Q=[this.currentPoint.clone()].concat(J),$=new zQ(Q);return this.curves.push($),this.currentPoint.copy(J[J.length-1]),this}arc(J,Q,$,Z,W,Y){let X=this.currentPoint.x,H=this.currentPoint.y;return this.absarc(J+X,Q+H,$,Z,W,Y),this}absarc(J,Q,$,Z,W,Y){return this.absellipse(J,Q,$,$,Z,W,Y),this}ellipse(J,Q,$,Z,W,Y,X,H){let U=this.currentPoint.x,K=this.currentPoint.y;return this.absellipse(J+U,Q+K,$,Z,W,Y,X,H),this}absellipse(J,Q,$,Z,W,Y,X,H){let U=new i6(J,Q,$,Z,W,Y,X,H);if(this.curves.length>0){let G=U.getPoint(0);if(!G.equals(this.currentPoint))this.lineTo(G.x,G.y)}this.curves.push(U);let K=U.getPoint(1);return this.currentPoint.copy(K),this}copy(J){return super.copy(J),this.currentPoint.copy(J.currentPoint),this}toJSON(){let J=super.toJSON();return J.currentPoint=this.currentPoint.toArray(),J}fromJSON(J){return super.fromJSON(J),this.currentPoint.fromArray(J.currentPoint),this}}class v9 extends l7{constructor(J){super(J);this.uuid=e8(),this.type="Shape",this.holes=[]}getPointsHoles(J){let Q=[];for(let $=0,Z=this.holes.length;$<Z;$++)Q[$]=this.holes[$].getPoints(J);return Q}extractPoints(J){return{shape:this.getPoints(J),holes:this.getPointsHoles(J)}}copy(J){super.copy(J),this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let Z=J.holes[Q];this.holes.push(Z.clone())}return this}toJSON(){let J=super.toJSON();J.uuid=this.uuid,J.holes=[];for(let Q=0,$=this.holes.length;Q<$;Q++){let Z=this.holes[Q];J.holes.push(Z.toJSON())}return J}fromJSON(J){super.fromJSON(J),this.uuid=J.uuid,this.holes=[];for(let Q=0,$=J.holes.length;Q<$;Q++){let Z=J.holes[Q];this.holes.push(new l7().fromJSON(Z))}return this}}function iU(J,Q,$=2){let Z=Q&&Q.length,W=Z?Q[0]*$:J.length,Y=UX(J,0,W,$,!0),X=[];if(!Y||Y.next===Y.prev)return X;let H,U,K;if(Z)Y=JK(J,Q,Y,$);if(J.length>80*$){H=1/0,U=1/0;let G=-1/0,E=-1/0;for(let N=$;N<W;N+=$){let F=J[N],M=J[N+1];if(F<H)H=F;if(M<U)U=M;if(F>G)G=F;if(M>E)E=M}K=Math.max(G-H,E-U),K=K!==0?32767/K:0}return A6(Y,X,$,H,U,K,0),X}function UX(J,Q,$,Z,W){let Y;if(W===EK(J,Q,$,Z)>0)for(let X=Q;X<$;X+=Z)Y=rW(X/Z|0,J[X],J[X+1],Y);else for(let X=$-Z;X>=Q;X-=Z)Y=rW(X/Z|0,J[X],J[X+1],Y);if(Y&&cJ(Y,Y.next))j6(Y),Y=Y.next;return Y}function EJ(J,Q){if(!J)return J;if(!Q)Q=J;let $=J,Z;do if(Z=!1,!$.steiner&&(cJ($,$.next)||M8($.prev,$,$.next)===0)){if(j6($),$=Q=$.prev,$===$.next)break;Z=!0}else $=$.next;while(Z||$!==Q);return Q}function A6(J,Q,$,Z,W,Y,X){if(!J)return;if(!X&&Y)YK(J,Z,W,Y);let H=J;while(J.prev!==J.next){let{prev:U,next:K}=J;if(Y?rU(J,Z,W,Y):aU(J)){Q.push(U.i,J.i,K.i),j6(J),J=K.next,H=K.next;continue}if(J=K,J===H){if(!X)A6(EJ(J),Q,$,Z,W,Y,1);else if(X===1)J=tU(EJ(J),Q),A6(J,Q,$,Z,W,Y,2);else if(X===2)eU(J,Q,$,Z,W,Y);break}}}function aU(J){let Q=J.prev,$=J,Z=J.next;if(M8(Q,$,Z)>=0)return!1;let W=Q.x,Y=$.x,X=Z.x,H=Q.y,U=$.y,K=Z.y,G=Math.min(W,Y,X),E=Math.min(H,U,K),N=Math.max(W,Y,X),F=Math.max(H,U,K),M=Z.next;while(M!==Q){if(M.x>=G&&M.x<=N&&M.y>=E&&M.y<=F&&_6(W,H,Y,U,X,K,M.x,M.y)&&M8(M.prev,M,M.next)>=0)return!1;M=M.next}return!0}function rU(J,Q,$,Z){let W=J.prev,Y=J,X=J.next;if(M8(W,Y,X)>=0)return!1;let H=W.x,U=Y.x,K=X.x,G=W.y,E=Y.y,N=X.y,F=Math.min(H,U,K),M=Math.min(G,E,N),R=Math.max(H,U,K),O=Math.max(G,E,N),q=z$(F,M,Q,$,Z),C=z$(R,O,Q,$,Z),k=J.prevZ,z=J.nextZ;while(k&&k.z>=q&&z&&z.z<=C){if(k.x>=F&&k.x<=R&&k.y>=M&&k.y<=O&&k!==W&&k!==X&&_6(H,G,U,E,K,N,k.x,k.y)&&M8(k.prev,k,k.next)>=0)return!1;if(k=k.prevZ,z.x>=F&&z.x<=R&&z.y>=M&&z.y<=O&&z!==W&&z!==X&&_6(H,G,U,E,K,N,z.x,z.y)&&M8(z.prev,z,z.next)>=0)return!1;z=z.nextZ}while(k&&k.z>=q){if(k.x>=F&&k.x<=R&&k.y>=M&&k.y<=O&&k!==W&&k!==X&&_6(H,G,U,E,K,N,k.x,k.y)&&M8(k.prev,k,k.next)>=0)return!1;k=k.prevZ}while(z&&z.z<=C){if(z.x>=F&&z.x<=R&&z.y>=M&&z.y<=O&&z!==W&&z!==X&&_6(H,G,U,E,K,N,z.x,z.y)&&M8(z.prev,z,z.next)>=0)return!1;z=z.nextZ}return!0}function tU(J,Q){let $=J;do{let Z=$.prev,W=$.next.next;if(!cJ(Z,W)&&GX(Z,$,$.next,W)&&S6(Z,W)&&S6(W,Z))Q.push(Z.i,$.i,W.i),j6($),j6($.next),$=J=W;$=$.next}while($!==J);return EJ($)}function eU(J,Q,$,Z,W,Y){let X=J;do{let H=X.next.next;while(H!==X.prev){if(X.i!==H.i&&UK(X,H)){let U=EX(X,H);X=EJ(X,X.next),U=EJ(U,U.next),A6(X,Q,$,Z,W,Y,0),A6(U,Q,$,Z,W,Y,0);return}H=H.next}X=X.next}while(X!==J)}function JK(J,Q,$,Z){let W=[];for(let Y=0,X=Q.length;Y<X;Y++){let H=Q[Y]*Z,U=Y<X-1?Q[Y+1]*Z:J.length,K=UX(J,H,U,Z,!1);if(K===K.next)K.steiner=!0;W.push(HK(K))}W.sort(QK);for(let Y=0;Y<W.length;Y++)$=$K(W[Y],$);return $}function QK(J,Q){let $=J.x-Q.x;if($===0){if($=J.y-Q.y,$===0){let Z=(J.next.y-J.y)/(J.next.x-J.x),W=(Q.next.y-Q.y)/(Q.next.x-Q.x);$=Z-W}}return $}function $K(J,Q){let $=ZK(J,Q);if(!$)return Q;let Z=EX($,J);return EJ(Z,Z.next),EJ($,$.next)}function ZK(J,Q){let $=Q,Z=J.x,W=J.y,Y=-1/0,X;if(cJ(J,$))return $;do{if(cJ(J,$.next))return $.next;else if(W<=$.y&&W>=$.next.y&&$.next.y!==$.y){let E=$.x+(W-$.y)*($.next.x-$.x)/($.next.y-$.y);if(E<=Z&&E>Y){if(Y=E,X=$.x<$.next.x?$:$.next,E===Z)return X}}$=$.next}while($!==Q);if(!X)return null;let H=X,U=X.x,K=X.y,G=1/0;$=X;do{if(Z>=$.x&&$.x>=U&&Z!==$.x&&KX(W<K?Z:Y,W,U,K,W<K?Y:Z,W,$.x,$.y)){let E=Math.abs(W-$.y)/(Z-$.x);if(S6($,J)&&(E<G||E===G&&($.x>X.x||$.x===X.x&&WK(X,$))))X=$,G=E}$=$.next}while($!==H);return X}function WK(J,Q){return M8(J.prev,J,Q.prev)<0&&M8(Q.next,J,J.next)<0}function YK(J,Q,$,Z){let W=J;do{if(W.z===0)W.z=z$(W.x,W.y,Q,$,Z);W.prevZ=W.prev,W.nextZ=W.next,W=W.next}while(W!==J);W.prevZ.nextZ=null,W.prevZ=null,XK(W)}function XK(J){let Q,$=1;do{let Z=J,W;J=null;let Y=null;Q=0;while(Z){Q++;let X=Z,H=0;for(let K=0;K<$;K++)if(H++,X=X.nextZ,!X)break;let U=$;while(H>0||U>0&&X){if(H!==0&&(U===0||!X||Z.z<=X.z))W=Z,Z=Z.nextZ,H--;else W=X,X=X.nextZ,U--;if(Y)Y.nextZ=W;else J=W;W.prevZ=Y,Y=W}Z=X}Y.nextZ=null,$*=2}while(Q>1);return J}function z$(J,Q,$,Z,W){return J=(J-$)*W|0,Q=(Q-Z)*W|0,J=(J|J<<8)&16711935,J=(J|J<<4)&252645135,J=(J|J<<2)&858993459,J=(J|J<<1)&1431655765,Q=(Q|Q<<8)&16711935,Q=(Q|Q<<4)&252645135,Q=(Q|Q<<2)&858993459,Q=(Q|Q<<1)&1431655765,J|Q<<1}function HK(J){let Q=J,$=J;do{if(Q.x<$.x||Q.x===$.x&&Q.y<$.y)$=Q;Q=Q.next}while(Q!==J);return $}function KX(J,Q,$,Z,W,Y,X,H){return(W-X)*(Q-H)>=(J-X)*(Y-H)&&(J-X)*(Z-H)>=($-X)*(Q-H)&&($-X)*(Y-H)>=(W-X)*(Z-H)}function _6(J,Q,$,Z,W,Y,X,H){return!(J===X&&Q===H)&&KX(J,Q,$,Z,W,Y,X,H)}function UK(J,Q){return J.next.i!==Q.i&&J.prev.i!==Q.i&&!KK(J,Q)&&(S6(J,Q)&&S6(Q,J)&&GK(J,Q)&&(M8(J.prev,J,Q.prev)||M8(J,Q.prev,Q))||cJ(J,Q)&&M8(J.prev,J,J.next)>0&&M8(Q.prev,Q,Q.next)>0)}function M8(J,Q,$){return(Q.y-J.y)*($.x-Q.x)-(Q.x-J.x)*($.y-Q.y)}function cJ(J,Q){return J.x===Q.x&&J.y===Q.y}function GX(J,Q,$,Z){let W=h7(M8(J,Q,$)),Y=h7(M8(J,Q,Z)),X=h7(M8($,Z,J)),H=h7(M8($,Z,Q));if(W!==Y&&X!==H)return!0;if(W===0&&f7(J,$,Q))return!0;if(Y===0&&f7(J,Z,Q))return!0;if(X===0&&f7($,J,Z))return!0;if(H===0&&f7($,Q,Z))return!0;return!1}function f7(J,Q,$){return Q.x<=Math.max(J.x,$.x)&&Q.x>=Math.min(J.x,$.x)&&Q.y<=Math.max(J.y,$.y)&&Q.y>=Math.min(J.y,$.y)}function h7(J){return J>0?1:J<0?-1:0}function KK(J,Q){let $=J;do{if($.i!==J.i&&$.next.i!==J.i&&$.i!==Q.i&&$.next.i!==Q.i&&GX($,$.next,J,Q))return!0;$=$.next}while($!==J);return!1}function S6(J,Q){return M8(J.prev,J,J.next)<0?M8(J,Q,J.next)>=0&&M8(J,J.prev,Q)>=0:M8(J,Q,J.prev)<0||M8(J,J.next,Q)<0}function GK(J,Q){let $=J,Z=!1,W=(J.x+Q.x)/2,Y=(J.y+Q.y)/2;do{if($.y>Y!==$.next.y>Y&&$.next.y!==$.y&&W<($.next.x-$.x)*(Y-$.y)/($.next.y-$.y)+$.x)Z=!Z;$=$.next}while($!==J);return Z}function EX(J,Q){let $=V$(J.i,J.x,J.y),Z=V$(Q.i,Q.x,Q.y),W=J.next,Y=Q.prev;return J.next=Q,Q.prev=J,$.next=W,W.prev=$,Z.next=$,$.prev=Z,Y.next=Z,Z.prev=Y,Z}function rW(J,Q,$,Z){let W=V$(J,Q,$);if(!Z)W.prev=W,W.next=W;else W.next=Z.next,W.prev=Z,Z.next.prev=W,Z.next=W;return W}function j6(J){if(J.next.prev=J.prev,J.prev.next=J.next,J.prevZ)J.prevZ.nextZ=J.nextZ;if(J.nextZ)J.nextZ.prevZ=J.prevZ}function V$(J,Q,$){return{i:J,x:Q,y:$,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function EK(J,Q,$,Z){let W=0;for(let Y=Q,X=$-Z;Y<$;Y+=Z)W+=(J[X]-J[Y])*(J[Y+1]+J[X+1]),X=Y;return W}class NX{static triangulate(J,Q,$=2){return iU(J,Q,$)}}class q9{static area(J){let Q=J.length,$=0;for(let Z=Q-1,W=0;W<Q;Z=W++)$+=J[Z].x*J[W].y-J[W].x*J[Z].y;return $*0.5}static isClockWise(J){return q9.area(J)<0}static triangulateShape(J,Q){let $=[],Z=[],W=[];tW(J),eW($,J);let Y=J.length;Q.forEach(tW);for(let H=0;H<Q.length;H++)Z.push(Y),Y+=Q[H].length,eW($,Q[H]);let X=NX.triangulate($,Z);for(let H=0;H<X.length;H+=3)W.push(X.slice(H,H+3));return W}}function tW(J){let Q=J.length;if(Q>2&&J[Q-1].equals(J[0]))J.pop()}function eW(J,Q){for(let $=0;$<Q.length;$++)J.push(Q[$].x),J.push(Q[$].y)}class b9 extends w8{constructor(J=new v9([new K0(0.5,0.5),new K0(-0.5,0.5),new K0(-0.5,-0.5),new K0(0.5,-0.5)]),Q={}){super();this.type="ExtrudeGeometry",this.parameters={shapes:J,options:Q},J=Array.isArray(J)?J:[J];let $=this,Z=[],W=[];for(let X=0,H=J.length;X<H;X++){let U=J[X];Y(U)}this.setAttribute("position",new O8(Z,3)),this.setAttribute("uv",new O8(W,2)),this.computeVertexNormals();function Y(X){let H=[],U=Q.curveSegments!==void 0?Q.curveSegments:12,K=Q.steps!==void 0?Q.steps:1,G=Q.depth!==void 0?Q.depth:1,E=Q.bevelEnabled!==void 0?Q.bevelEnabled:!0,N=Q.bevelThickness!==void 0?Q.bevelThickness:0.2,F=Q.bevelSize!==void 0?Q.bevelSize:N-0.1,M=Q.bevelOffset!==void 0?Q.bevelOffset:0,R=Q.bevelSegments!==void 0?Q.bevelSegments:3,O=Q.extrudePath,q=Q.UVGenerator!==void 0?Q.UVGenerator:NK,C,k=!1,z,S,I,w;if(O)C=O.getSpacedPoints(K),k=!0,E=!1,z=O.computeFrenetFrames(K,!1),S=new T,I=new T,w=new T;if(!E)R=0,N=0,F=0,M=0;let b=X.extractPoints(U),V=b.shape,L=b.holes;if(!q9.isClockWise(V)){V=V.reverse();for(let j=0,y=L.length;j<y;j++){let g=L[j];if(q9.isClockWise(g))L[j]=g.reverse()}}function f(j){let p=j[0];for(let Y0=1;Y0<=j.length;Y0++){let $0=Y0%j.length,e=j[$0],k0=e.x-p.x,C0=e.y-p.y,h0=k0*k0+C0*C0,P=Math.max(Math.abs(e.x),Math.abs(e.y),Math.abs(p.x),Math.abs(p.y)),D=0.000000000000000000010000000000000001*P*P;if(h0<=D){j.splice($0,1),Y0--;continue}p=e}}f(V),L.forEach(f);let d=L.length,h=V;for(let j=0;j<d;j++){let y=L[j];V=V.concat(y)}function o(j,y,g){if(!y)console.error("THREE.ExtrudeGeometry: vec does not exist");return j.clone().addScaledVector(y,g)}let c=V.length;function n(j,y,g){let p,Y0,$0,e=j.x-y.x,k0=j.y-y.y,C0=g.x-j.x,h0=g.y-j.y,P=e*e+k0*k0,D=e*h0-k0*C0;if(Math.abs(D)>Number.EPSILON){let x=Math.sqrt(P),Q0=Math.sqrt(C0*C0+h0*h0),Z0=y.x-k0/x,t=y.y+e/x,z0=g.x-h0/Q0,O0=g.y+C0/Q0,I0=((z0-Z0)*h0-(O0-t)*C0)/(e*h0-k0*C0);p=Z0+e*I0-j.x,Y0=t+k0*I0-j.y;let p0=p*p+Y0*Y0;if(p0<=2)return new K0(p,Y0);else $0=Math.sqrt(p0/2)}else{let x=!1;if(e>Number.EPSILON){if(C0>Number.EPSILON)x=!0}else if(e<-Number.EPSILON){if(C0<-Number.EPSILON)x=!0}else if(Math.sign(k0)===Math.sign(h0))x=!0;if(x)p=-k0,Y0=e,$0=Math.sqrt(P);else p=e,Y0=k0,$0=Math.sqrt(P/2)}return new K0(p/$0,Y0/$0)}let u=[];for(let j=0,y=h.length,g=y-1,p=j+1;j<y;j++,g++,p++){if(g===y)g=0;if(p===y)p=0;u[j]=n(h[j],h[g],h[p])}let G0=[],X0,_0=u.concat();for(let j=0,y=d;j<y;j++){let g=L[j];X0=[];for(let p=0,Y0=g.length,$0=Y0-1,e=p+1;p<Y0;p++,$0++,e++){if($0===Y0)$0=0;if(e===Y0)e=0;X0[p]=n(g[p],g[$0],g[e])}G0.push(X0),_0=_0.concat(X0)}let S0;if(R===0)S0=q9.triangulateShape(h,L);else{let j=[],y=[];for(let g=0;g<R;g++){let p=g/R,Y0=N*Math.cos(p*Math.PI/2),$0=F*Math.sin(p*Math.PI/2)+M;for(let e=0,k0=h.length;e<k0;e++){let C0=o(h[e],u[e],$0);if(F0(C0.x,C0.y,-Y0),p===0)j.push(C0)}for(let e=0,k0=d;e<k0;e++){let C0=L[e];X0=G0[e];let h0=[];for(let P=0,D=C0.length;P<D;P++){let x=o(C0[P],X0[P],$0);if(F0(x.x,x.y,-Y0),p===0)h0.push(x)}if(p===0)y.push(h0)}}S0=q9.triangulateShape(j,y)}let l0=S0.length,u0=F+M;for(let j=0;j<c;j++){let y=E?o(V[j],_0[j],u0):V[j];if(!k)F0(y.x,y.y,0);else I.copy(z.normals[0]).multiplyScalar(y.x),S.copy(z.binormals[0]).multiplyScalar(y.y),w.copy(C[0]).add(I).add(S),F0(w.x,w.y,w.z)}for(let j=1;j<=K;j++)for(let y=0;y<c;y++){let g=E?o(V[y],_0[y],u0):V[y];if(!k)F0(g.x,g.y,G/K*j);else I.copy(z.normals[j]).multiplyScalar(g.x),S.copy(z.binormals[j]).multiplyScalar(g.y),w.copy(C[j]).add(I).add(S),F0(w.x,w.y,w.z)}for(let j=R-1;j>=0;j--){let y=j/R,g=N*Math.cos(y*Math.PI/2),p=F*Math.sin(y*Math.PI/2)+M;for(let Y0=0,$0=h.length;Y0<$0;Y0++){let e=o(h[Y0],u[Y0],p);F0(e.x,e.y,G+g)}for(let Y0=0,$0=L.length;Y0<$0;Y0++){let e=L[Y0];X0=G0[Y0];for(let k0=0,C0=e.length;k0<C0;k0++){let h0=o(e[k0],X0[k0],p);if(!k)F0(h0.x,h0.y,G+g);else F0(h0.x,h0.y+C[K-1].y,C[K-1].x+g)}}}a(),H0();function a(){let j=Z.length/3;if(E){let y=0,g=c*y;for(let p=0;p<l0;p++){let Y0=S0[p];r(Y0[2]+g,Y0[1]+g,Y0[0]+g)}y=K+R*2,g=c*y;for(let p=0;p<l0;p++){let Y0=S0[p];r(Y0[0]+g,Y0[1]+g,Y0[2]+g)}}else{for(let y=0;y<l0;y++){let g=S0[y];r(g[2],g[1],g[0])}for(let y=0;y<l0;y++){let g=S0[y];r(g[0]+c*K,g[1]+c*K,g[2]+c*K)}}$.addGroup(j,Z.length/3-j,0)}function H0(){let j=Z.length/3,y=0;U0(h,y),y+=h.length;for(let g=0,p=L.length;g<p;g++){let Y0=L[g];U0(Y0,y),y+=Y0.length}$.addGroup(j,Z.length/3-j,1)}function U0(j,y){let g=j.length;while(--g>=0){let p=g,Y0=g-1;if(Y0<0)Y0=j.length-1;for(let $0=0,e=K+R*2;$0<e;$0++){let k0=c*$0,C0=c*($0+1),h0=y+p+k0,P=y+Y0+k0,D=y+Y0+C0,x=y+p+C0;J0(h0,P,D,x)}}}function F0(j,y,g){H.push(j),H.push(y),H.push(g)}function r(j,y,g){y0(j),y0(y),y0(g);let p=Z.length/3,Y0=q.generateTopUV($,Z,p-3,p-2,p-1);A(Y0[0]),A(Y0[1]),A(Y0[2])}function J0(j,y,g,p){y0(j),y0(y),y0(p),y0(y),y0(g),y0(p);let Y0=Z.length/3,$0=q.generateSideWallUV($,Z,Y0-6,Y0-3,Y0-2,Y0-1);A($0[0]),A($0[1]),A($0[3]),A($0[1]),A($0[2]),A($0[3])}function y0(j){Z.push(H[j*3+0]),Z.push(H[j*3+1]),Z.push(H[j*3+2])}function A(j){W.push(j.x),W.push(j.y)}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes,$=this.parameters.options;return qK(Q,$,J)}static fromJSON(J,Q){let $=[];for(let W=0,Y=J.shapes.length;W<Y;W++){let X=Q[J.shapes[W]];$.push(X)}let Z=J.options.extrudePath;if(Z!==void 0)J.options.extrudePath=new L$[Z.type]().fromJSON(Z);return new b9($,J.options)}}var NK={generateTopUV:function(J,Q,$,Z,W){let Y=Q[$*3],X=Q[$*3+1],H=Q[Z*3],U=Q[Z*3+1],K=Q[W*3],G=Q[W*3+1];return[new K0(Y,X),new K0(H,U),new K0(K,G)]},generateSideWallUV:function(J,Q,$,Z,W,Y){let X=Q[$*3],H=Q[$*3+1],U=Q[$*3+2],K=Q[Z*3],G=Q[Z*3+1],E=Q[Z*3+2],N=Q[W*3],F=Q[W*3+1],M=Q[W*3+2],R=Q[Y*3],O=Q[Y*3+1],q=Q[Y*3+2];if(Math.abs(H-G)<Math.abs(X-K))return[new K0(X,1-U),new K0(K,1-E),new K0(N,1-M),new K0(R,1-q)];else return[new K0(H,1-U),new K0(G,1-E),new K0(F,1-M),new K0(O,1-q)]}};function qK(J,Q,$){if($.shapes=[],Array.isArray(J))for(let Z=0,W=J.length;Z<W;Z++){let Y=J[Z];$.shapes.push(Y.uuid)}else $.shapes.push(J.uuid);if($.options=Object.assign({},Q),Q.extrudePath!==void 0)$.options.extrudePath=Q.extrudePath.toJSON();return $}class MJ extends w8{constructor(J=1,Q=1,$=1,Z=1){super();this.type="PlaneGeometry",this.parameters={width:J,height:Q,widthSegments:$,heightSegments:Z};let W=J/2,Y=Q/2,X=Math.floor($),H=Math.floor(Z),U=X+1,K=H+1,G=J/X,E=Q/H,N=[],F=[],M=[],R=[];for(let O=0;O<K;O++){let q=O*E-Y;for(let C=0;C<U;C++){let k=C*G-W;F.push(k,-q,0),M.push(0,0,1),R.push(C/X),R.push(1-O/H)}}for(let O=0;O<H;O++)for(let q=0;q<X;q++){let C=q+U*O,k=q+U*(O+1),z=q+1+U*(O+1),S=q+1+U*O;N.push(C,k,S),N.push(k,z,S)}this.setIndex(N),this.setAttribute("position",new O8(F,3)),this.setAttribute("normal",new O8(M,3)),this.setAttribute("uv",new O8(R,2))}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}static fromJSON(J){return new MJ(J.width,J.height,J.widthSegments,J.heightSegments)}}class Z9 extends w8{constructor(J=new v9([new K0(0,0.5),new K0(-0.5,-0.5),new K0(0.5,-0.5)]),Q=12){super();this.type="ShapeGeometry",this.parameters={shapes:J,curveSegments:Q};let $=[],Z=[],W=[],Y=[],X=0,H=0;if(Array.isArray(J)===!1)U(J);else for(let K=0;K<J.length;K++)U(J[K]),this.addGroup(X,H,K),X+=H,H=0;this.setIndex($),this.setAttribute("position",new O8(Z,3)),this.setAttribute("normal",new O8(W,3)),this.setAttribute("uv",new O8(Y,2));function U(K){let G=Z.length/3,E=K.extractPoints(Q),N=E.shape,F=E.holes;if(q9.isClockWise(N)===!1)N=N.reverse();for(let R=0,O=F.length;R<O;R++){let q=F[R];if(q9.isClockWise(q)===!0)F[R]=q.reverse()}let M=q9.triangulateShape(N,F);for(let R=0,O=F.length;R<O;R++){let q=F[R];N=N.concat(q)}for(let R=0,O=N.length;R<O;R++){let q=N[R];Z.push(q.x,q.y,0),W.push(0,0,1),Y.push(q.x,q.y)}for(let R=0,O=M.length;R<O;R++){let q=M[R],C=q[0]+G,k=q[1]+G,z=q[2]+G;$.push(C,k,z),H+=3}}}copy(J){return super.copy(J),this.parameters=Object.assign({},J.parameters),this}toJSON(){let J=super.toJSON(),Q=this.parameters.shapes;return OK(Q,J)}static fromJSON(J,Q){let $=[];for(let Z=0,W=J.shapes.length;Z<W;Z++){let Y=Q[J.shapes[Z]];$.push(Y)}return new Z9($,J.curveSegments)}}function OK(J,Q){if(Q.shapes=[],Array.isArray(J))for(let $=0,Z=J.length;$<Z;$++){let W=J[$];Q.shapes.push(W.uuid)}else Q.shapes.push(J.uuid);return Q}class x8 extends m8{constructor(J){super();this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new d0(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new d0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new S8,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.defines={STANDARD:""},this.color.copy(J.color),this.roughness=J.roughness,this.metalness=J.metalness,this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.roughnessMap=J.roughnessMap,this.metalnessMap=J.metalnessMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.envMapIntensity=J.envMapIntensity,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class B8 extends x8{constructor(J){super();this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new K0(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return a0(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(Q){this.ior=(1+0.4*Q)/(1-0.4*Q)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new d0(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new d0(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new d0(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(J)}get anisotropy(){return this._anisotropy}set anisotropy(J){if(this._anisotropy>0!==J>0)this.version++;this._anisotropy=J}get clearcoat(){return this._clearcoat}set clearcoat(J){if(this._clearcoat>0!==J>0)this.version++;this._clearcoat=J}get iridescence(){return this._iridescence}set iridescence(J){if(this._iridescence>0!==J>0)this.version++;this._iridescence=J}get dispersion(){return this._dispersion}set dispersion(J){if(this._dispersion>0!==J>0)this.version++;this._dispersion=J}get sheen(){return this._sheen}set sheen(J){if(this._sheen>0!==J>0)this.version++;this._sheen=J}get transmission(){return this._transmission}set transmission(J){if(this._transmission>0!==J>0)this.version++;this._transmission=J}copy(J){return super.copy(J),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=J.anisotropy,this.anisotropyRotation=J.anisotropyRotation,this.anisotropyMap=J.anisotropyMap,this.clearcoat=J.clearcoat,this.clearcoatMap=J.clearcoatMap,this.clearcoatRoughness=J.clearcoatRoughness,this.clearcoatRoughnessMap=J.clearcoatRoughnessMap,this.clearcoatNormalMap=J.clearcoatNormalMap,this.clearcoatNormalScale.copy(J.clearcoatNormalScale),this.dispersion=J.dispersion,this.ior=J.ior,this.iridescence=J.iridescence,this.iridescenceMap=J.iridescenceMap,this.iridescenceIOR=J.iridescenceIOR,this.iridescenceThicknessRange=[...J.iridescenceThicknessRange],this.iridescenceThicknessMap=J.iridescenceThicknessMap,this.sheen=J.sheen,this.sheenColor.copy(J.sheenColor),this.sheenColorMap=J.sheenColorMap,this.sheenRoughness=J.sheenRoughness,this.sheenRoughnessMap=J.sheenRoughnessMap,this.transmission=J.transmission,this.transmissionMap=J.transmissionMap,this.thickness=J.thickness,this.thicknessMap=J.thicknessMap,this.attenuationDistance=J.attenuationDistance,this.attenuationColor.copy(J.attenuationColor),this.specularIntensity=J.specularIntensity,this.specularIntensityMap=J.specularIntensityMap,this.specularColor.copy(J.specularColor),this.specularColorMap=J.specularColorMap,this}}class VQ extends m8{constructor(J){super();this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new d0(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new d0(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new K0(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new S8,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(J)}copy(J){return super.copy(J),this.color.copy(J.color),this.map=J.map,this.lightMap=J.lightMap,this.lightMapIntensity=J.lightMapIntensity,this.aoMap=J.aoMap,this.aoMapIntensity=J.aoMapIntensity,this.emissive.copy(J.emissive),this.emissiveMap=J.emissiveMap,this.emissiveIntensity=J.emissiveIntensity,this.bumpMap=J.bumpMap,this.bumpScale=J.bumpScale,this.normalMap=J.normalMap,this.normalMapType=J.normalMapType,this.normalScale.copy(J.normalScale),this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.specularMap=J.specularMap,this.alphaMap=J.alphaMap,this.envMap=J.envMap,this.envMapRotation.copy(J.envMapRotation),this.combine=J.combine,this.reflectivity=J.reflectivity,this.refractionRatio=J.refractionRatio,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this.wireframeLinecap=J.wireframeLinecap,this.wireframeLinejoin=J.wireframeLinejoin,this.flatShading=J.flatShading,this.fog=J.fog,this}}class SZ extends m8{constructor(J){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(J)}copy(J){return super.copy(J),this.depthPacking=J.depthPacking,this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this.wireframe=J.wireframe,this.wireframeLinewidth=J.wireframeLinewidth,this}}class jZ extends m8{constructor(J){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(J)}copy(J){return super.copy(J),this.map=J.map,this.alphaMap=J.alphaMap,this.displacementMap=J.displacementMap,this.displacementScale=J.displacementScale,this.displacementBias=J.displacementBias,this}}function x7(J,Q){if(!J||J.constructor===Q)return J;if(typeof Q.BYTES_PER_ELEMENT==="number")return new Q(J);return Array.prototype.slice.call(J)}function FK(J){return ArrayBuffer.isView(J)&&!(J instanceof DataView)}function RK(J){function Q(W,Y){return J[W]-J[Y]}let $=J.length,Z=Array($);for(let W=0;W!==$;++W)Z[W]=W;return Z.sort(Q),Z}function JY(J,Q,$){let Z=J.length,W=new J.constructor(Z);for(let Y=0,X=0;X!==Z;++Y){let H=$[Y]*Q;for(let U=0;U!==Q;++U)W[X++]=J[H+U]}return W}function qX(J,Q,$,Z){let W=1,Y=J[0];while(Y!==void 0&&Y[Z]===void 0)Y=J[W++];if(Y===void 0)return;let X=Y[Z];if(X===void 0)return;if(Array.isArray(X))do{if(X=Y[Z],X!==void 0)Q.push(Y.time),$.push(...X);Y=J[W++]}while(Y!==void 0);else if(X.toArray!==void 0)do{if(X=Y[Z],X!==void 0)Q.push(Y.time),X.toArray($,$.length);Y=J[W++]}while(Y!==void 0);else do{if(X=Y[Z],X!==void 0)Q.push(Y.time),$.push(X);Y=J[W++]}while(Y!==void 0)}class r9{constructor(J,Q,$,Z){this.parameterPositions=J,this._cachedIndex=0,this.resultBuffer=Z!==void 0?Z:new Q.constructor($),this.sampleValues=Q,this.valueSize=$,this.settings=null,this.DefaultSettings_={}}evaluate(J){let Q=this.parameterPositions,$=this._cachedIndex,Z=Q[$],W=Q[$-1];$:{J:{let Y;Q:{Z:if(!(J<Z)){for(let X=$+2;;){if(Z===void 0){if(J<W)break Z;return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}if($===X)break;if(W=Z,Z=Q[++$],J<Z)break J}Y=Q.length;break Q}if(!(J>=W)){let X=Q[1];if(J<X)$=2,W=X;for(let H=$-2;;){if(W===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if($===H)break;if(Z=W,W=Q[--$-1],J>=W)break J}Y=$,$=0;break Q}break $}while($<Y){let X=$+Y>>>1;if(J<Q[X])Y=X;else $=X+1}if(Z=Q[$],W=Q[$-1],W===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(Z===void 0)return $=Q.length,this._cachedIndex=$,this.copySampleValue_($-1)}this._cachedIndex=$,this.intervalChanged_($,W,Z)}return this.interpolate_($,W,J,Z)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,Z=this.valueSize,W=J*Z;for(let Y=0;Y!==Z;++Y)Q[Y]=$[W+Y];return Q}interpolate_(){throw Error("call to abstract method")}intervalChanged_(){}}class yZ extends r9{constructor(J,Q,$,Z){super(J,Q,$,Z);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(J,Q,$){let Z=this.parameterPositions,W=J-2,Y=J+1,X=Z[W],H=Z[Y];if(X===void 0)switch(this.getSettings_().endingStart){case 2401:W=J,X=2*Q-$;break;case 2402:W=Z.length-2,X=Q+Z[W]-Z[W+1];break;default:W=J,X=$}if(H===void 0)switch(this.getSettings_().endingEnd){case 2401:Y=J,H=2*$-Q;break;case 2402:Y=1,H=$+Z[1]-Z[0];break;default:Y=J-1,H=Q}let U=($-Q)*0.5,K=this.valueSize;this._weightPrev=U/(Q-X),this._weightNext=U/(H-$),this._offsetPrev=W*K,this._offsetNext=Y*K}interpolate_(J,Q,$,Z){let W=this.resultBuffer,Y=this.sampleValues,X=this.valueSize,H=J*X,U=H-X,K=this._offsetPrev,G=this._offsetNext,E=this._weightPrev,N=this._weightNext,F=($-Q)/(Z-Q),M=F*F,R=M*F,O=-E*R+2*E*M-E*F,q=(1+E)*R+(-1.5-2*E)*M+(-0.5+E)*F+1,C=(-1-N)*R+(1.5+N)*M+0.5*F,k=N*R-N*M;for(let z=0;z!==X;++z)W[z]=O*Y[K+z]+q*Y[U+z]+C*Y[H+z]+k*Y[G+z];return W}}class vZ extends r9{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J,Q,$,Z){let W=this.resultBuffer,Y=this.sampleValues,X=this.valueSize,H=J*X,U=H-X,K=($-Q)/(Z-Q),G=1-K;for(let E=0;E!==X;++E)W[E]=Y[U+E]*G+Y[H+E]*K;return W}}class bZ extends r9{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J){return this.copySampleValue_(J-1)}}class i8{constructor(J,Q,$,Z){if(J===void 0)throw Error("THREE.KeyframeTrack: track name is undefined");if(Q===void 0||Q.length===0)throw Error("THREE.KeyframeTrack: no keyframes in track named "+J);this.name=J,this.times=x7(Q,this.TimeBufferType),this.values=x7($,this.ValueBufferType),this.setInterpolation(Z||this.DefaultInterpolation)}static toJSON(J){let Q=J.constructor,$;if(Q.toJSON!==this.toJSON)$=Q.toJSON(J);else{$={name:J.name,times:x7(J.times,Array),values:x7(J.values,Array)};let Z=J.getInterpolation();if(Z!==J.DefaultInterpolation)$.interpolation=Z}return $.type=J.ValueTypeName,$}InterpolantFactoryMethodDiscrete(J){return new bZ(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodLinear(J){return new vZ(this.times,this.values,this.getValueSize(),J)}InterpolantFactoryMethodSmooth(J){return new yZ(this.times,this.values,this.getValueSize(),J)}setInterpolation(J){let Q;switch(J){case 2300:Q=this.InterpolantFactoryMethodDiscrete;break;case 2301:Q=this.InterpolantFactoryMethodLinear;break;case 2302:Q=this.InterpolantFactoryMethodSmooth;break}if(Q===void 0){let $="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(J!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error($);return console.warn("THREE.KeyframeTrack:",$),this}return this.createInterpolant=Q,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302}}getValueSize(){return this.values.length/this.times.length}shift(J){if(J!==0){let Q=this.times;for(let $=0,Z=Q.length;$!==Z;++$)Q[$]+=J}return this}scale(J){if(J!==1){let Q=this.times;for(let $=0,Z=Q.length;$!==Z;++$)Q[$]*=J}return this}trim(J,Q){let $=this.times,Z=$.length,W=0,Y=Z-1;while(W!==Z&&$[W]<J)++W;while(Y!==-1&&$[Y]>Q)--Y;if(++Y,W!==0||Y!==Z){if(W>=Y)Y=Math.max(Y,1),W=Y-1;let X=this.getValueSize();this.times=$.slice(W,Y),this.values=this.values.slice(W*X,Y*X)}return this}validate(){let J=!0,Q=this.getValueSize();if(Q-Math.floor(Q)!==0)console.error("THREE.KeyframeTrack: Invalid value size in track.",this),J=!1;let $=this.times,Z=this.values,W=$.length;if(W===0)console.error("THREE.KeyframeTrack: Track is empty.",this),J=!1;let Y=null;for(let X=0;X!==W;X++){let H=$[X];if(typeof H==="number"&&isNaN(H)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,X,H),J=!1;break}if(Y!==null&&Y>H){console.error("THREE.KeyframeTrack: Out of order keys.",this,X,H,Y),J=!1;break}Y=H}if(Z!==void 0){if(FK(Z))for(let X=0,H=Z.length;X!==H;++X){let U=Z[X];if(isNaN(U)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,X,U),J=!1;break}}}return J}optimize(){let J=this.times.slice(),Q=this.values.slice(),$=this.getValueSize(),Z=this.getInterpolation()===2302,W=J.length-1,Y=1;for(let X=1;X<W;++X){let H=!1,U=J[X],K=J[X+1];if(U!==K&&(X!==1||U!==J[0]))if(!Z){let G=X*$,E=G-$,N=G+$;for(let F=0;F!==$;++F){let M=Q[G+F];if(M!==Q[E+F]||M!==Q[N+F]){H=!0;break}}}else H=!0;if(H){if(X!==Y){J[Y]=J[X];let G=X*$,E=Y*$;for(let N=0;N!==$;++N)Q[E+N]=Q[G+N]}++Y}}if(W>0){J[Y]=J[W];for(let X=W*$,H=Y*$,U=0;U!==$;++U)Q[H+U]=Q[X+U];++Y}if(Y!==J.length)this.times=J.slice(0,Y),this.values=Q.slice(0,Y*$);else this.times=J,this.values=Q;return this}clone(){let J=this.times.slice(),Q=this.values.slice(),Z=new this.constructor(this.name,J,Q);return Z.createInterpolant=this.createInterpolant,Z}}i8.prototype.ValueTypeName="";i8.prototype.TimeBufferType=Float32Array;i8.prototype.ValueBufferType=Float32Array;i8.prototype.DefaultInterpolation=2301;class t9 extends i8{constructor(J,Q,$){super(J,Q,$)}}t9.prototype.ValueTypeName="bool";t9.prototype.ValueBufferType=Array;t9.prototype.DefaultInterpolation=2300;t9.prototype.InterpolantFactoryMethodLinear=void 0;t9.prototype.InterpolantFactoryMethodSmooth=void 0;class BQ extends i8{constructor(J,Q,$,Z){super(J,Q,$,Z)}}BQ.prototype.ValueTypeName="color";class P9 extends i8{constructor(J,Q,$,Z){super(J,Q,$,Z)}}P9.prototype.ValueTypeName="number";class fZ extends r9{constructor(J,Q,$,Z){super(J,Q,$,Z)}interpolate_(J,Q,$,Z){let W=this.resultBuffer,Y=this.sampleValues,X=this.valueSize,H=($-Q)/(Z-Q),U=J*X;for(let K=U+X;U!==K;U+=4)J8.slerpFlat(W,0,Y,U-X,Y,U,H);return W}}class f9 extends i8{constructor(J,Q,$,Z){super(J,Q,$,Z)}InterpolantFactoryMethodLinear(J){return new fZ(this.times,this.values,this.getValueSize(),J)}}f9.prototype.ValueTypeName="quaternion";f9.prototype.InterpolantFactoryMethodSmooth=void 0;class e9 extends i8{constructor(J,Q,$){super(J,Q,$)}}e9.prototype.ValueTypeName="string";e9.prototype.ValueBufferType=Array;e9.prototype.DefaultInterpolation=2300;e9.prototype.InterpolantFactoryMethodLinear=void 0;e9.prototype.InterpolantFactoryMethodSmooth=void 0;class w9 extends i8{constructor(J,Q,$,Z){super(J,Q,$,Z)}}w9.prototype.ValueTypeName="vector";class CQ{constructor(J="",Q=-1,$=[],Z=2500){if(this.name=J,this.tracks=$,this.duration=Q,this.blendMode=Z,this.uuid=e8(),this.userData={},this.duration<0)this.resetDuration()}static parse(J){let Q=[],$=J.tracks,Z=1/(J.fps||1);for(let Y=0,X=$.length;Y!==X;++Y)Q.push(kK($[Y]).scale(Z));let W=new this(J.name,J.duration,Q,J.blendMode);return W.uuid=J.uuid,W.userData=JSON.parse(J.userData||"{}"),W}static toJSON(J){let Q=[],$=J.tracks,Z={name:J.name,duration:J.duration,tracks:Q,uuid:J.uuid,blendMode:J.blendMode,userData:JSON.stringify(J.userData)};for(let W=0,Y=$.length;W!==Y;++W)Q.push(i8.toJSON($[W]));return Z}static CreateFromMorphTargetSequence(J,Q,$,Z){let W=Q.length,Y=[];for(let X=0;X<W;X++){let H=[],U=[];H.push((X+W-1)%W,X,(X+1)%W),U.push(0,1,0);let K=RK(H);if(H=JY(H,1,K),U=JY(U,1,K),!Z&&H[0]===0)H.push(W),U.push(U[0]);Y.push(new P9(".morphTargetInfluences["+Q[X].name+"]",H,U).scale(1/$))}return new this(J,-1,Y)}static findByName(J,Q){let $=J;if(!Array.isArray(J)){let Z=J;$=Z.geometry&&Z.geometry.animations||Z.animations}for(let Z=0;Z<$.length;Z++)if($[Z].name===Q)return $[Z];return null}static CreateClipsFromMorphTargetSequences(J,Q,$){let Z={},W=/^([\w-]*?)([\d]+)$/;for(let X=0,H=J.length;X<H;X++){let U=J[X],K=U.name.match(W);if(K&&K.length>1){let G=K[1],E=Z[G];if(!E)Z[G]=E=[];E.push(U)}}let Y=[];for(let X in Z)Y.push(this.CreateFromMorphTargetSequence(X,Z[X],Q,$));return Y}static parseAnimation(J,Q){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!J)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let $=function(G,E,N,F,M){if(N.length!==0){let R=[],O=[];if(qX(N,R,O,F),R.length!==0)M.push(new G(E,R,O))}},Z=[],W=J.name||"default",Y=J.fps||30,X=J.blendMode,H=J.length||-1,U=J.hierarchy||[];for(let G=0;G<U.length;G++){let E=U[G].keys;if(!E||E.length===0)continue;if(E[0].morphTargets){let N={},F;for(F=0;F<E.length;F++)if(E[F].morphTargets)for(let M=0;M<E[F].morphTargets.length;M++)N[E[F].morphTargets[M]]=-1;for(let M in N){let R=[],O=[];for(let q=0;q!==E[F].morphTargets.length;++q){let C=E[F];R.push(C.time),O.push(C.morphTarget===M?1:0)}Z.push(new P9(".morphTargetInfluence["+M+"]",R,O))}H=N.length*Y}else{let N=".bones["+Q[G].name+"]";$(w9,N+".position",E,"pos",Z),$(f9,N+".quaternion",E,"rot",Z),$(w9,N+".scale",E,"scl",Z)}}if(Z.length===0)return null;return new this(W,H,Z,X)}resetDuration(){let J=this.tracks,Q=0;for(let $=0,Z=J.length;$!==Z;++$){let W=this.tracks[$];Q=Math.max(Q,W.times[W.times.length-1])}return this.duration=Q,this}trim(){for(let J=0;J<this.tracks.length;J++)this.tracks[J].trim(0,this.duration);return this}validate(){let J=!0;for(let Q=0;Q<this.tracks.length;Q++)J=J&&this.tracks[Q].validate();return J}optimize(){for(let J=0;J<this.tracks.length;J++)this.tracks[J].optimize();return this}clone(){let J=[];for(let $=0;$<this.tracks.length;$++)J.push(this.tracks[$].clone());let Q=new this.constructor(this.name,this.duration,J,this.blendMode);return Q.userData=JSON.parse(JSON.stringify(this.userData)),Q}toJSON(){return this.constructor.toJSON(this)}}function MK(J){switch(J.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return P9;case"vector":case"vector2":case"vector3":case"vector4":return w9;case"color":return BQ;case"quaternion":return f9;case"bool":case"boolean":return t9;case"string":return e9}throw Error("THREE.KeyframeTrack: Unsupported typeName: "+J)}function kK(J){if(J.type===void 0)throw Error("THREE.KeyframeTrack: track type undefined, can not parse");let Q=MK(J.type);if(J.times===void 0){let $=[],Z=[];qX(J.keys,$,Z,"value"),J.times=$,J.values=Z}if(Q.parse!==void 0)return Q.parse(J);else return new Q(J.name,J.times,J.values,J.interpolation)}var O9={enabled:!1,files:{},add:function(J,Q){if(this.enabled===!1)return;this.files[J]=Q},get:function(J){if(this.enabled===!1)return;return this.files[J]},remove:function(J){delete this.files[J]},clear:function(){this.files={}}};class hZ{constructor(J,Q,$){let Z=this,W=!1,Y=0,X=0,H=void 0,U=[];this.onStart=void 0,this.onLoad=J,this.onProgress=Q,this.onError=$,this.abortController=new AbortController,this.itemStart=function(K){if(X++,W===!1){if(Z.onStart!==void 0)Z.onStart(K,Y,X)}W=!0},this.itemEnd=function(K){if(Y++,Z.onProgress!==void 0)Z.onProgress(K,Y,X);if(Y===X){if(W=!1,Z.onLoad!==void 0)Z.onLoad()}},this.itemError=function(K){if(Z.onError!==void 0)Z.onError(K)},this.resolveURL=function(K){if(H)return H(K);return K},this.setURLModifier=function(K){return H=K,this},this.addHandler=function(K,G){return U.push(K,G),this},this.removeHandler=function(K){let G=U.indexOf(K);if(G!==-1)U.splice(G,2);return this},this.getHandler=function(K){for(let G=0,E=U.length;G<E;G+=2){let N=U[G],F=U[G+1];if(N.global)N.lastIndex=0;if(N.test(K))return F}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}var OX=new hZ;class h9{constructor(J){this.manager=J!==void 0?J:OX,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(J,Q){let $=this;return new Promise(function(Z,W){$.load(J,Z,Q,W)})}parse(){}setCrossOrigin(J){return this.crossOrigin=J,this}setWithCredentials(J){return this.withCredentials=J,this}setPath(J){return this.path=J,this}setResourcePath(J){return this.resourcePath=J,this}setRequestHeader(J){return this.requestHeader=J,this}abort(){return this}}h9.DEFAULT_MATERIAL_NAME="__DEFAULT";var _9={};class FX extends Error{constructor(J,Q){super(J);this.response=Q}}class a6 extends h9{constructor(J){super(J);this.mimeType="",this.responseType="",this._abortController=new AbortController}load(J,Q,$,Z){if(J===void 0)J="";if(this.path!==void 0)J=this.path+J;J=this.manager.resolveURL(J);let W=O9.get(`file:${J}`);if(W!==void 0)return this.manager.itemStart(J),setTimeout(()=>{if(Q)Q(W);this.manager.itemEnd(J)},0),W;if(_9[J]!==void 0){_9[J].push({onLoad:Q,onProgress:$,onError:Z});return}_9[J]=[],_9[J].push({onLoad:Q,onProgress:$,onError:Z});let Y=new Request(J,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),X=this.mimeType,H=this.responseType;fetch(Y).then((U)=>{if(U.status===200||U.status===0){if(U.status===0)console.warn("THREE.FileLoader: HTTP Status 0 received.");if(typeof ReadableStream>"u"||U.body===void 0||U.body.getReader===void 0)return U;let K=_9[J],G=U.body.getReader(),E=U.headers.get("X-File-Size")||U.headers.get("Content-Length"),N=E?parseInt(E):0,F=N!==0,M=0,R=new ReadableStream({start(O){q();function q(){G.read().then(({done:C,value:k})=>{if(C)O.close();else{M+=k.byteLength;let z=new ProgressEvent("progress",{lengthComputable:F,loaded:M,total:N});for(let S=0,I=K.length;S<I;S++){let w=K[S];if(w.onProgress)w.onProgress(z)}O.enqueue(k),q()}},(C)=>{O.error(C)})}}});return new Response(R)}else throw new FX(`fetch for "${U.url}" responded with ${U.status}: ${U.statusText}`,U)}).then((U)=>{switch(H){case"arraybuffer":return U.arrayBuffer();case"blob":return U.blob();case"document":return U.text().then((K)=>{return new DOMParser().parseFromString(K,X)});case"json":return U.json();default:if(X==="")return U.text();else{let G=/charset="?([^;"\s]*)"?/i.exec(X),E=G&&G[1]?G[1].toLowerCase():void 0,N=new TextDecoder(E);return U.arrayBuffer().then((F)=>N.decode(F))}}}).then((U)=>{O9.add(`file:${J}`,U);let K=_9[J];delete _9[J];for(let G=0,E=K.length;G<E;G++){let N=K[G];if(N.onLoad)N.onLoad(U)}}).catch((U)=>{let K=_9[J];if(K===void 0)throw this.manager.itemError(J),U;delete _9[J];for(let G=0,E=K.length;G<E;G++){let N=K[G];if(N.onError)N.onError(U)}this.manager.itemError(J)}).finally(()=>{this.manager.itemEnd(J)}),this.manager.itemStart(J)}setResponseType(J){return this.responseType=J,this}setMimeType(J){return this.mimeType=J,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}var lJ=new WeakMap;class xZ extends h9{constructor(J){super(J)}load(J,Q,$,Z){if(this.path!==void 0)J=this.path+J;J=this.manager.resolveURL(J);let W=this,Y=O9.get(`image:${J}`);if(Y!==void 0){if(Y.complete===!0)W.manager.itemStart(J),setTimeout(function(){if(Q)Q(Y);W.manager.itemEnd(J)},0);else{let G=lJ.get(Y);if(G===void 0)G=[],lJ.set(Y,G);G.push({onLoad:Q,onError:Z})}return Y}let X=dJ("img");function H(){if(K(),Q)Q(this);let G=lJ.get(this)||[];for(let E=0;E<G.length;E++){let N=G[E];if(N.onLoad)N.onLoad(this)}lJ.delete(this),W.manager.itemEnd(J)}function U(G){if(K(),Z)Z(G);O9.remove(`image:${J}`);let E=lJ.get(this)||[];for(let N=0;N<E.length;N++){let F=E[N];if(F.onError)F.onError(G)}lJ.delete(this),W.manager.itemError(J),W.manager.itemEnd(J)}function K(){X.removeEventListener("load",H,!1),X.removeEventListener("error",U,!1)}if(X.addEventListener("load",H,!1),X.addEventListener("error",U,!1),J.slice(0,5)!=="data:"){if(this.crossOrigin!==void 0)X.crossOrigin=this.crossOrigin}return O9.add(`image:${J}`,X),W.manager.itemStart(J),X.src=J,X}}class _Q extends h9{constructor(J){super(J)}load(J,Q,$,Z){let W=new k8,Y=new xZ(this.manager);return Y.setCrossOrigin(this.crossOrigin),Y.setPath(this.path),Y.load(J,function(X){if(W.image=X,W.needsUpdate=!0,Q!==void 0)Q(W)},$,Z),W}}class Z6 extends G8{constructor(J,Q=1){super();this.isLight=!0,this.type="Light",this.color=new d0(J),this.intensity=Q}dispose(){}copy(J,Q){return super.copy(J,Q),this.color.copy(J.color),this.intensity=J.intensity,this}toJSON(J){let Q=super.toJSON(J);if(Q.object.color=this.color.getHex(),Q.object.intensity=this.intensity,this.groundColor!==void 0)Q.object.groundColor=this.groundColor.getHex();if(this.distance!==void 0)Q.object.distance=this.distance;if(this.angle!==void 0)Q.object.angle=this.angle;if(this.decay!==void 0)Q.object.decay=this.decay;if(this.penumbra!==void 0)Q.object.penumbra=this.penumbra;if(this.shadow!==void 0)Q.object.shadow=this.shadow.toJSON();if(this.target!==void 0)Q.object.target=this.target.uuid;return Q}}var R$=new g0,QY=new T,$Y=new T;class IQ{constructor(J){this.camera=J,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new K0(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new g0,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new n6,this._frameExtents=new K0(1,1),this._viewportCount=1,this._viewports=[new $8(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(J){let Q=this.camera,$=this.matrix;if(QY.setFromMatrixPosition(J.matrixWorld),Q.position.copy(QY),$Y.setFromMatrixPosition(J.target.matrixWorld),Q.lookAt($Y),Q.updateMatrixWorld(),R$.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),this._frustum.setFromProjectionMatrix(R$,Q.coordinateSystem,Q.reversedDepth),Q.reversedDepth)$.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,1,0,0,0,0,1);else $.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1);$.multiply(R$)}getViewport(J){return this._viewports[J]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(J){return this.camera=J.camera.clone(),this.intensity=J.intensity,this.bias=J.bias,this.radius=J.radius,this.autoUpdate=J.autoUpdate,this.needsUpdate=J.needsUpdate,this.normalBias=J.normalBias,this.blurSamples=J.blurSamples,this.mapSize.copy(J.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let J={};if(this.intensity!==1)J.intensity=this.intensity;if(this.bias!==0)J.bias=this.bias;if(this.normalBias!==0)J.normalBias=this.normalBias;if(this.radius!==1)J.radius=this.radius;if(this.mapSize.x!==512||this.mapSize.y!==512)J.mapSize=this.mapSize.toArray();return J.camera=this.camera.toJSON(!1).object,delete J.camera.matrix,J}}class RX extends IQ{constructor(){super(new z8(50,1,0.5,500));this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(J){let Q=this.camera,$=KJ*2*J.angle*this.focus,Z=this.mapSize.width/this.mapSize.height*this.aspect,W=J.distance||Q.far;if($!==Q.fov||Z!==Q.aspect||W!==Q.far)Q.fov=$,Q.aspect=Z,Q.far=W,Q.updateProjectionMatrix();super.updateMatrices(J)}copy(J){return super.copy(J),this.focus=J.focus,this}}class PQ extends Z6{constructor(J,Q,$=0,Z=Math.PI/3,W=0,Y=2){super(J,Q);this.isSpotLight=!0,this.type="SpotLight",this.position.copy(G8.DEFAULT_UP),this.updateMatrix(),this.target=new G8,this.distance=$,this.angle=Z,this.penumbra=W,this.decay=Y,this.map=null,this.shadow=new RX}get power(){return this.intensity*Math.PI}set power(J){this.intensity=J/Math.PI}dispose(){this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.angle=J.angle,this.penumbra=J.penumbra,this.decay=J.decay,this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}}var ZY=new g0,C6=new T,M$=new T;class MX extends IQ{constructor(){super(new z8(90,1,0.5,500));this.isPointLightShadow=!0,this._frameExtents=new K0(4,2),this._viewportCount=6,this._viewports=[new $8(2,1,1,1),new $8(0,1,1,1),new $8(3,1,1,1),new $8(1,1,1,1),new $8(3,0,1,1),new $8(1,0,1,1)],this._cubeDirections=[new T(1,0,0),new T(-1,0,0),new T(0,0,1),new T(0,0,-1),new T(0,1,0),new T(0,-1,0)],this._cubeUps=[new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,1,0),new T(0,0,1),new T(0,0,-1)]}updateMatrices(J,Q=0){let $=this.camera,Z=this.matrix,W=J.distance||$.far;if(W!==$.far)$.far=W,$.updateProjectionMatrix();C6.setFromMatrixPosition(J.matrixWorld),$.position.copy(C6),M$.copy($.position),M$.add(this._cubeDirections[Q]),$.up.copy(this._cubeUps[Q]),$.lookAt(M$),$.updateMatrixWorld(),Z.makeTranslation(-C6.x,-C6.y,-C6.z),ZY.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ZY,$.coordinateSystem,$.reversedDepth)}}class W6 extends Z6{constructor(J,Q,$=0,Z=2){super(J,Q);this.isPointLight=!0,this.type="PointLight",this.distance=$,this.decay=Z,this.shadow=new MX}get power(){return this.intensity*4*Math.PI}set power(J){this.intensity=J/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(J,Q){return super.copy(J,Q),this.distance=J.distance,this.decay=J.decay,this.shadow=J.shadow.clone(),this}}class Y6 extends KQ{constructor(J=-1,Q=1,$=1,Z=-1,W=0.1,Y=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=J,this.right=Q,this.top=$,this.bottom=Z,this.near=W,this.far=Y,this.updateProjectionMatrix()}copy(J,Q){return super.copy(J,Q),this.left=J.left,this.right=J.right,this.top=J.top,this.bottom=J.bottom,this.near=J.near,this.far=J.far,this.zoom=J.zoom,this.view=J.view===null?null:Object.assign({},J.view),this}setViewOffset(J,Q,$,Z,W,Y){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=J,this.view.fullHeight=Q,this.view.offsetX=$,this.view.offsetY=Z,this.view.width=W,this.view.height=Y,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let J=(this.right-this.left)/(2*this.zoom),Q=(this.top-this.bottom)/(2*this.zoom),$=(this.right+this.left)/2,Z=(this.top+this.bottom)/2,W=$-J,Y=$+J,X=Z+Q,H=Z-Q;if(this.view!==null&&this.view.enabled){let U=(this.right-this.left)/this.view.fullWidth/this.zoom,K=(this.top-this.bottom)/this.view.fullHeight/this.zoom;W+=U*this.view.offsetX,Y=W+U*this.view.width,X-=K*this.view.offsetY,H=X-K*this.view.height}this.projectionMatrix.makeOrthographic(W,Y,X,H,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(J){let Q=super.toJSON(J);if(Q.object.zoom=this.zoom,Q.object.left=this.left,Q.object.right=this.right,Q.object.top=this.top,Q.object.bottom=this.bottom,Q.object.near=this.near,Q.object.far=this.far,this.view!==null)Q.object.view=Object.assign({},this.view);return Q}}class kX extends IQ{constructor(){super(new Y6(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class K9 extends Z6{constructor(J,Q){super(J,Q);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(G8.DEFAULT_UP),this.updateMatrix(),this.target=new G8,this.shadow=new kX}dispose(){this.shadow.dispose()}copy(J){return super.copy(J),this.target=J.target.clone(),this.shadow=J.shadow.clone(),this}}class X6 extends Z6{constructor(J,Q){super(J,Q);this.isAmbientLight=!0,this.type="AmbientLight"}}class JJ{static extractUrlBase(J){let Q=J.lastIndexOf("/");if(Q===-1)return"./";return J.slice(0,Q+1)}static resolveURL(J,Q){if(typeof J!=="string"||J==="")return"";if(/^https?:\/\//i.test(Q)&&/^\//.test(J))Q=Q.replace(/(^https?:\/\/[^\/]+).*/i,"$1");if(/^(https?:)?\/\//i.test(J))return J;if(/^data:.*,.*$/i.test(J))return J;if(/^blob:.*$/i.test(J))return J;return Q+J}}var k$=new WeakMap;class wQ extends h9{constructor(J){super(J);if(this.isImageBitmapLoader=!0,typeof createImageBitmap>"u")console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported.");if(typeof fetch>"u")console.warn("THREE.ImageBitmapLoader: fetch() not supported.");this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(J){return this.options=J,this}load(J,Q,$,Z){if(J===void 0)J="";if(this.path!==void 0)J=this.path+J;J=this.manager.resolveURL(J);let W=this,Y=O9.get(`image-bitmap:${J}`);if(Y!==void 0){if(W.manager.itemStart(J),Y.then){Y.then((U)=>{if(k$.has(Y)===!0){if(Z)Z(k$.get(Y));W.manager.itemError(J),W.manager.itemEnd(J)}else{if(Q)Q(U);return W.manager.itemEnd(J),U}});return}return setTimeout(function(){if(Q)Q(Y);W.manager.itemEnd(J)},0),Y}let X={};X.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",X.headers=this.requestHeader,X.signal=typeof AbortSignal.any==="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let H=fetch(J,X).then(function(U){return U.blob()}).then(function(U){return createImageBitmap(U,Object.assign(W.options,{colorSpaceConversion:"none"}))}).then(function(U){if(O9.add(`image-bitmap:${J}`,U),Q)Q(U);return W.manager.itemEnd(J),U}).catch(function(U){if(Z)Z(U);k$.set(H,U),O9.remove(`image-bitmap:${J}`),W.manager.itemError(J),W.manager.itemEnd(J)});O9.add(`image-bitmap:${J}`,H),W.manager.itemStart(J)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}}class gZ extends z8{constructor(J=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=J}}var pZ="\\[\\]\\.:\\/",DK=new RegExp("["+pZ+"]","g"),lZ="[^"+pZ+"]",LK="[^"+pZ.replace("\\.","")+"]",zK=/((?:WC+[\/:])*)/.source.replace("WC",lZ),VK=/(WCOD+)?/.source.replace("WCOD",LK),BK=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",lZ),CK=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",lZ),_K=new RegExp("^"+zK+VK+BK+CK+"$"),IK=["material","materials","bones","map"];class DX{constructor(J,Q,$){let Z=$||Z8.parseTrackName(Q);this._targetGroup=J,this._bindings=J.subscribe_(Q,Z)}getValue(J,Q){this.bind();let $=this._targetGroup.nCachedObjects_,Z=this._bindings[$];if(Z!==void 0)Z.getValue(J,Q)}setValue(J,Q){let $=this._bindings;for(let Z=this._targetGroup.nCachedObjects_,W=$.length;Z!==W;++Z)$[Z].setValue(J,Q)}bind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].bind()}unbind(){let J=this._bindings;for(let Q=this._targetGroup.nCachedObjects_,$=J.length;Q!==$;++Q)J[Q].unbind()}}class Z8{constructor(J,Q,$){this.path=Q,this.parsedPath=$||Z8.parseTrackName(Q),this.node=Z8.findNode(J,this.parsedPath.nodeName),this.rootNode=J,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(J,Q,$){if(!(J&&J.isAnimationObjectGroup))return new Z8(J,Q,$);else return new Z8.Composite(J,Q,$)}static sanitizeNodeName(J){return J.replace(/\s/g,"_").replace(DK,"")}static parseTrackName(J){let Q=_K.exec(J);if(Q===null)throw Error("PropertyBinding: Cannot parse trackName: "+J);let $={nodeName:Q[2],objectName:Q[3],objectIndex:Q[4],propertyName:Q[5],propertyIndex:Q[6]},Z=$.nodeName&&$.nodeName.lastIndexOf(".");if(Z!==void 0&&Z!==-1){let W=$.nodeName.substring(Z+1);if(IK.indexOf(W)!==-1)$.nodeName=$.nodeName.substring(0,Z),$.objectName=W}if($.propertyName===null||$.propertyName.length===0)throw Error("PropertyBinding: can not parse propertyName from trackName: "+J);return $}static findNode(J,Q){if(Q===void 0||Q===""||Q==="."||Q===-1||Q===J.name||Q===J.uuid)return J;if(J.skeleton){let $=J.skeleton.getBoneByName(Q);if($!==void 0)return $}if(J.children){let $=function(W){for(let Y=0;Y<W.length;Y++){let X=W[Y];if(X.name===Q||X.uuid===Q)return X;let H=$(X.children);if(H)return H}return null},Z=$(J.children);if(Z)return Z}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(J,Q){J[Q]=this.targetObject[this.propertyName]}_getValue_array(J,Q){let $=this.resolvedProperty;for(let Z=0,W=$.length;Z!==W;++Z)J[Q++]=$[Z]}_getValue_arrayElement(J,Q){J[Q]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(J,Q){this.resolvedProperty.toArray(J,Q)}_setValue_direct(J,Q){this.targetObject[this.propertyName]=J[Q]}_setValue_direct_setNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(J,Q){this.targetObject[this.propertyName]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(J,Q){let $=this.resolvedProperty;for(let Z=0,W=$.length;Z!==W;++Z)$[Z]=J[Q++]}_setValue_array_setNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let Z=0,W=$.length;Z!==W;++Z)$[Z]=J[Q++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(J,Q){let $=this.resolvedProperty;for(let Z=0,W=$.length;Z!==W;++Z)$[Z]=J[Q++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q]}_setValue_arrayElement_setNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty[this.propertyIndex]=J[Q],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(J,Q){this.resolvedProperty.fromArray(J,Q)}_setValue_fromArray_setNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(J,Q){this.resolvedProperty.fromArray(J,Q),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(J,Q){this.bind(),this.getValue(J,Q)}_setValue_unbound(J,Q){this.bind(),this.setValue(J,Q)}bind(){let J=this.node,Q=this.parsedPath,$=Q.objectName,Z=Q.propertyName,W=Q.propertyIndex;if(!J)J=Z8.findNode(this.rootNode,Q.nodeName),this.node=J;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!J){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if($){let U=Q.objectIndex;switch($){case"materials":if(!J.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}J=J.material.materials;break;case"bones":if(!J.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}J=J.skeleton.bones;for(let K=0;K<J.length;K++)if(J[K].name===U){U=K;break}break;case"map":if("map"in J){J=J.map;break}if(!J.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!J.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}J=J.material.map;break;default:if(J[$]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}J=J[$]}if(U!==void 0){if(J[U]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,J);return}J=J[U]}}let Y=J[Z];if(Y===void 0){let U=Q.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+U+"."+Z+" but it wasn't found.",J);return}let X=this.Versioning.None;if(this.targetObject=J,J.isMaterial===!0)X=this.Versioning.NeedsUpdate;else if(J.isObject3D===!0)X=this.Versioning.MatrixWorldNeedsUpdate;let H=this.BindingType.Direct;if(W!==void 0){if(Z==="morphTargetInfluences"){if(!J.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!J.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(J.morphTargetDictionary[W]!==void 0)W=J.morphTargetDictionary[W]}H=this.BindingType.ArrayElement,this.resolvedProperty=Y,this.propertyIndex=W}else if(Y.fromArray!==void 0&&Y.toArray!==void 0)H=this.BindingType.HasFromToArray,this.resolvedProperty=Y;else if(Array.isArray(Y))H=this.BindingType.EntireArray,this.resolvedProperty=Y;else this.propertyName=Z;this.getValue=this.GetterByBindingType[H],this.setValue=this.SetterByBindingTypeAndVersioning[H][X]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}Z8.Composite=DX;Z8.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Z8.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Z8.prototype.GetterByBindingType=[Z8.prototype._getValue_direct,Z8.prototype._getValue_array,Z8.prototype._getValue_arrayElement,Z8.prototype._getValue_toArray];Z8.prototype.SetterByBindingTypeAndVersioning=[[Z8.prototype._setValue_direct,Z8.prototype._setValue_direct_setNeedsUpdate,Z8.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Z8.prototype._setValue_array,Z8.prototype._setValue_array_setNeedsUpdate,Z8.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Z8.prototype._setValue_arrayElement,Z8.prototype._setValue_arrayElement_setNeedsUpdate,Z8.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Z8.prototype._setValue_fromArray,Z8.prototype._setValue_fromArray_setNeedsUpdate,Z8.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var SN=new Float32Array(1);var WY=new g0;class QJ{constructor(J,Q,$=0,Z=1/0){this.ray=new FJ(J,Q),this.near=$,this.far=Z,this.camera=null,this.layers=new l6,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(J,Q){this.ray.set(J,Q)}setFromCamera(J,Q){if(Q.isPerspectiveCamera)this.ray.origin.setFromMatrixPosition(Q.matrixWorld),this.ray.direction.set(J.x,J.y,0.5).unproject(Q).sub(this.ray.origin).normalize(),this.camera=Q;else if(Q.isOrthographicCamera)this.ray.origin.set(J.x,J.y,(Q.near+Q.far)/(Q.near-Q.far)).unproject(Q),this.ray.direction.set(0,0,-1).transformDirection(Q.matrixWorld),this.camera=Q;else console.error("THREE.Raycaster: Unsupported camera type: "+Q.type)}setFromXRController(J){return WY.identity().extractRotation(J.matrixWorld),this.ray.origin.setFromMatrixPosition(J.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(WY),this}intersectObject(J,Q=!0,$=[]){return B$(J,this,$,Q),$.sort(YY),$}intersectObjects(J,Q=!0,$=[]){for(let Z=0,W=J.length;Z<W;Z++)B$(J[Z],this,$,Q);return $.sort(YY),$}}function YY(J,Q){return J.distance-Q.distance}function B$(J,Q,$,Z){let W=!0;if(J.layers.test(Q.layers)){if(J.raycast(Q,$)===!1)W=!1}if(W===!0&&Z===!0){let Y=J.children;for(let X=0,H=Y.length;X<H;X++)B$(Y[X],Q,$,!0)}}function mZ(J,Q,$,Z){let W=PK(Z);switch($){case 1021:return J*Q;case 1028:return J*Q/W.components*W.byteLength;case 1029:return J*Q/W.components*W.byteLength;case 1030:return J*Q*2/W.components*W.byteLength;case 1031:return J*Q*2/W.components*W.byteLength;case 1022:return J*Q*3/W.components*W.byteLength;case 1023:return J*Q*4/W.components*W.byteLength;case 1033:return J*Q*4/W.components*W.byteLength;case 33776:case 33777:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 33778:case 33779:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 35841:case 35843:return Math.max(J,16)*Math.max(Q,8)/4;case 35840:case 35842:return Math.max(J,8)*Math.max(Q,8)/2;case 36196:case 37492:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*8;case 37496:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37808:return Math.floor((J+3)/4)*Math.floor((Q+3)/4)*16;case 37809:return Math.floor((J+4)/5)*Math.floor((Q+3)/4)*16;case 37810:return Math.floor((J+4)/5)*Math.floor((Q+4)/5)*16;case 37811:return Math.floor((J+5)/6)*Math.floor((Q+4)/5)*16;case 37812:return Math.floor((J+5)/6)*Math.floor((Q+5)/6)*16;case 37813:return Math.floor((J+7)/8)*Math.floor((Q+4)/5)*16;case 37814:return Math.floor((J+7)/8)*Math.floor((Q+5)/6)*16;case 37815:return Math.floor((J+7)/8)*Math.floor((Q+7)/8)*16;case 37816:return Math.floor((J+9)/10)*Math.floor((Q+4)/5)*16;case 37817:return Math.floor((J+9)/10)*Math.floor((Q+5)/6)*16;case 37818:return Math.floor((J+9)/10)*Math.floor((Q+7)/8)*16;case 37819:return Math.floor((J+9)/10)*Math.floor((Q+9)/10)*16;case 37820:return Math.floor((J+11)/12)*Math.floor((Q+9)/10)*16;case 37821:return Math.floor((J+11)/12)*Math.floor((Q+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(J/4)*Math.ceil(Q/4)*16;case 36283:case 36284:return Math.ceil(J/4)*Math.ceil(Q/4)*8;case 36285:case 36286:return Math.ceil(J/4)*Math.ceil(Q/4)*16}throw Error(`Unable to determine texture byte length for ${$} format.`)}function PK(J){switch(J){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${J}.`)}if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));if(typeof window<"u")if(window.__THREE__)console.warn("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="180";function dX(){let J=null,Q=!1,$=null,Z=null;function W(Y,X){$(Y,X),Z=J.requestAnimationFrame(W)}return{start:function(){if(Q===!0)return;if($===null)return;Z=J.requestAnimationFrame(W),Q=!0},stop:function(){J.cancelAnimationFrame(Z),Q=!1},setAnimationLoop:function(Y){$=Y},setContext:function(Y){J=Y}}}function wK(J){let Q=new WeakMap;function $(H,U){let{array:K,usage:G}=H,E=K.byteLength,N=J.createBuffer();J.bindBuffer(U,N),J.bufferData(U,K,G),H.onUploadCallback();let F;if(K instanceof Float32Array)F=J.FLOAT;else if(typeof Float16Array<"u"&&K instanceof Float16Array)F=J.HALF_FLOAT;else if(K instanceof Uint16Array)if(H.isFloat16BufferAttribute)F=J.HALF_FLOAT;else F=J.UNSIGNED_SHORT;else if(K instanceof Int16Array)F=J.SHORT;else if(K instanceof Uint32Array)F=J.UNSIGNED_INT;else if(K instanceof Int32Array)F=J.INT;else if(K instanceof Int8Array)F=J.BYTE;else if(K instanceof Uint8Array)F=J.UNSIGNED_BYTE;else if(K instanceof Uint8ClampedArray)F=J.UNSIGNED_BYTE;else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: "+K);return{buffer:N,type:F,bytesPerElement:K.BYTES_PER_ELEMENT,version:H.version,size:E}}function Z(H,U,K){let{array:G,updateRanges:E}=U;if(J.bindBuffer(K,H),E.length===0)J.bufferSubData(K,0,G);else{E.sort((F,M)=>F.start-M.start);let N=0;for(let F=1;F<E.length;F++){let M=E[N],R=E[F];if(R.start<=M.start+M.count+1)M.count=Math.max(M.count,R.start+R.count-M.start);else++N,E[N]=R}E.length=N+1;for(let F=0,M=E.length;F<M;F++){let R=E[F];J.bufferSubData(K,R.start*G.BYTES_PER_ELEMENT,G,R.start,R.count)}U.clearUpdateRanges()}U.onUploadCallback()}function W(H){if(H.isInterleavedBufferAttribute)H=H.data;return Q.get(H)}function Y(H){if(H.isInterleavedBufferAttribute)H=H.data;let U=Q.get(H);if(U)J.deleteBuffer(U.buffer),Q.delete(H)}function X(H,U){if(H.isInterleavedBufferAttribute)H=H.data;if(H.isGLBufferAttribute){let G=Q.get(H);if(!G||G.version<H.version)Q.set(H,{buffer:H.buffer,type:H.type,bytesPerElement:H.elementSize,version:H.version});return}let K=Q.get(H);if(K===void 0)Q.set(H,$(H,U));else if(K.version<H.version){if(K.size!==H.array.byteLength)throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");Z(K.buffer,H,U),K.version=H.version}}return{get:W,remove:Y,update:X}}var TK=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,AK=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,SK=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,jK=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yK=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,vK=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bK=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,fK=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,hK=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,xK=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gK=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pK=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lK=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,mK=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,dK=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,uK=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cK=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,nK=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,sK=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,oK=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,iK=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,aK=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,rK=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,tK=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,eK=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,J1=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Q1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,$1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Z1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,W1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Y1="gl_FragColor = linearToOutputTexel( gl_FragColor );",X1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,H1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,U1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,K1=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,G1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,E1=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,N1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,q1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,O1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,F1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,R1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,M1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,k1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,D1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,L1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,z1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,V1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,B1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,C1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,I1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,P1=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,w1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,T1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,A1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,S1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,j1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,y1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,v1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,b1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,f1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,h1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,x1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,g1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,p1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,m1=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,d1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,u1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,c1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,n1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,s1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,o1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,i1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,a1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,r1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,t1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,e1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,JG=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,QG=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,$G=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ZG=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,WG=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,YG=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,XG=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,HG=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,UG=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,KG=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,GG=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,EG=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,NG=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,qG=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,OG=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,FG=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,RG=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,MG=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,kG=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,DG=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,LG=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zG=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,VG=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,BG=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,CG=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_G=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,IG=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,PG=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,wG=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,TG=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,AG=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,SG=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jG=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yG=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vG=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,bG=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,fG=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,hG=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,xG=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,gG=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pG=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,lG=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,mG=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,dG=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uG=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cG=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nG=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,sG=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oG=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,iG=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,aG=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rG=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tG=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,eG=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,JE=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,QE=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$E=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ZE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,WE=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,YE=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,XE=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,HE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,o0={alphahash_fragment:TK,alphahash_pars_fragment:AK,alphamap_fragment:SK,alphamap_pars_fragment:jK,alphatest_fragment:yK,alphatest_pars_fragment:vK,aomap_fragment:bK,aomap_pars_fragment:fK,batching_pars_vertex:hK,batching_vertex:xK,begin_vertex:gK,beginnormal_vertex:pK,bsdfs:lK,iridescence_fragment:mK,bumpmap_pars_fragment:dK,clipping_planes_fragment:uK,clipping_planes_pars_fragment:cK,clipping_planes_pars_vertex:nK,clipping_planes_vertex:sK,color_fragment:oK,color_pars_fragment:iK,color_pars_vertex:aK,color_vertex:rK,common:tK,cube_uv_reflection_fragment:eK,defaultnormal_vertex:J1,displacementmap_pars_vertex:Q1,displacementmap_vertex:$1,emissivemap_fragment:Z1,emissivemap_pars_fragment:W1,colorspace_fragment:Y1,colorspace_pars_fragment:X1,envmap_fragment:H1,envmap_common_pars_fragment:U1,envmap_pars_fragment:K1,envmap_pars_vertex:G1,envmap_physical_pars_fragment:z1,envmap_vertex:E1,fog_vertex:N1,fog_pars_vertex:q1,fog_fragment:O1,fog_pars_fragment:F1,gradientmap_pars_fragment:R1,lightmap_pars_fragment:M1,lights_lambert_fragment:k1,lights_lambert_pars_fragment:D1,lights_pars_begin:L1,lights_toon_fragment:V1,lights_toon_pars_fragment:B1,lights_phong_fragment:C1,lights_phong_pars_fragment:_1,lights_physical_fragment:I1,lights_physical_pars_fragment:P1,lights_fragment_begin:w1,lights_fragment_maps:T1,lights_fragment_end:A1,logdepthbuf_fragment:S1,logdepthbuf_pars_fragment:j1,logdepthbuf_pars_vertex:y1,logdepthbuf_vertex:v1,map_fragment:b1,map_pars_fragment:f1,map_particle_fragment:h1,map_particle_pars_fragment:x1,metalnessmap_fragment:g1,metalnessmap_pars_fragment:p1,morphinstance_vertex:l1,morphcolor_vertex:m1,morphnormal_vertex:d1,morphtarget_pars_vertex:u1,morphtarget_vertex:c1,normal_fragment_begin:n1,normal_fragment_maps:s1,normal_pars_fragment:o1,normal_pars_vertex:i1,normal_vertex:a1,normalmap_pars_fragment:r1,clearcoat_normal_fragment_begin:t1,clearcoat_normal_fragment_maps:e1,clearcoat_pars_fragment:JG,iridescence_pars_fragment:QG,opaque_fragment:$G,packing:ZG,premultiplied_alpha_fragment:WG,project_vertex:YG,dithering_fragment:XG,dithering_pars_fragment:HG,roughnessmap_fragment:UG,roughnessmap_pars_fragment:KG,shadowmap_pars_fragment:GG,shadowmap_pars_vertex:EG,shadowmap_vertex:NG,shadowmask_pars_fragment:qG,skinbase_vertex:OG,skinning_pars_vertex:FG,skinning_vertex:RG,skinnormal_vertex:MG,specularmap_fragment:kG,specularmap_pars_fragment:DG,tonemapping_fragment:LG,tonemapping_pars_fragment:zG,transmission_fragment:VG,transmission_pars_fragment:BG,uv_pars_fragment:CG,uv_pars_vertex:_G,uv_vertex:IG,worldpos_vertex:PG,background_vert:wG,background_frag:TG,backgroundCube_vert:AG,backgroundCube_frag:SG,cube_vert:jG,cube_frag:yG,depth_vert:vG,depth_frag:bG,distanceRGBA_vert:fG,distanceRGBA_frag:hG,equirect_vert:xG,equirect_frag:gG,linedashed_vert:pG,linedashed_frag:lG,meshbasic_vert:mG,meshbasic_frag:dG,meshlambert_vert:uG,meshlambert_frag:cG,meshmatcap_vert:nG,meshmatcap_frag:sG,meshnormal_vert:oG,meshnormal_frag:iG,meshphong_vert:aG,meshphong_frag:rG,meshphysical_vert:tG,meshphysical_frag:eG,meshtoon_vert:JE,meshtoon_frag:QE,points_vert:$E,points_frag:ZE,shadow_vert:WE,shadow_frag:YE,sprite_vert:XE,sprite_frag:HE},M0={common:{diffuse:{value:new d0(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new s0},alphaMap:{value:null},alphaMapTransform:{value:new s0},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new s0}},envmap:{envMap:{value:null},envMapRotation:{value:new s0},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new s0}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new s0}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new s0},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new s0},normalScale:{value:new K0(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new s0},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new s0}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new s0}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new s0}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new d0(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new d0(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new s0},alphaTest:{value:0},uvTransform:{value:new s0}},sprite:{diffuse:{value:new d0(16777215)},opacity:{value:1},center:{value:new K0(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new s0},alphaMap:{value:null},alphaMapTransform:{value:new s0},alphaTest:{value:0}}},k9={basic:{uniforms:y8([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.fog]),vertexShader:o0.meshbasic_vert,fragmentShader:o0.meshbasic_frag},lambert:{uniforms:y8([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,M0.lights,{emissive:{value:new d0(0)}}]),vertexShader:o0.meshlambert_vert,fragmentShader:o0.meshlambert_frag},phong:{uniforms:y8([M0.common,M0.specularmap,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,M0.lights,{emissive:{value:new d0(0)},specular:{value:new d0(1118481)},shininess:{value:30}}]),vertexShader:o0.meshphong_vert,fragmentShader:o0.meshphong_frag},standard:{uniforms:y8([M0.common,M0.envmap,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.roughnessmap,M0.metalnessmap,M0.fog,M0.lights,{emissive:{value:new d0(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:o0.meshphysical_vert,fragmentShader:o0.meshphysical_frag},toon:{uniforms:y8([M0.common,M0.aomap,M0.lightmap,M0.emissivemap,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.gradientmap,M0.fog,M0.lights,{emissive:{value:new d0(0)}}]),vertexShader:o0.meshtoon_vert,fragmentShader:o0.meshtoon_frag},matcap:{uniforms:y8([M0.common,M0.bumpmap,M0.normalmap,M0.displacementmap,M0.fog,{matcap:{value:null}}]),vertexShader:o0.meshmatcap_vert,fragmentShader:o0.meshmatcap_frag},points:{uniforms:y8([M0.points,M0.fog]),vertexShader:o0.points_vert,fragmentShader:o0.points_frag},dashed:{uniforms:y8([M0.common,M0.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:o0.linedashed_vert,fragmentShader:o0.linedashed_frag},depth:{uniforms:y8([M0.common,M0.displacementmap]),vertexShader:o0.depth_vert,fragmentShader:o0.depth_frag},normal:{uniforms:y8([M0.common,M0.bumpmap,M0.normalmap,M0.displacementmap,{opacity:{value:1}}]),vertexShader:o0.meshnormal_vert,fragmentShader:o0.meshnormal_frag},sprite:{uniforms:y8([M0.sprite,M0.fog]),vertexShader:o0.sprite_vert,fragmentShader:o0.sprite_frag},background:{uniforms:{uvTransform:{value:new s0},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:o0.background_vert,fragmentShader:o0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new s0}},vertexShader:o0.backgroundCube_vert,fragmentShader:o0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:o0.cube_vert,fragmentShader:o0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:o0.equirect_vert,fragmentShader:o0.equirect_frag},distanceRGBA:{uniforms:y8([M0.common,M0.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:o0.distanceRGBA_vert,fragmentShader:o0.distanceRGBA_frag},shadow:{uniforms:y8([M0.lights,M0.fog,{color:{value:new d0(0)},opacity:{value:1}}]),vertexShader:o0.shadow_vert,fragmentShader:o0.shadow_frag}};k9.physical={uniforms:y8([k9.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new s0},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new s0},clearcoatNormalScale:{value:new K0(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new s0},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new s0},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new s0},sheen:{value:0},sheenColor:{value:new d0(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new s0},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new s0},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new s0},transmissionSamplerSize:{value:new K0},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new s0},attenuationDistance:{value:0},attenuationColor:{value:new d0(0)},specularColor:{value:new d0(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new s0},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new s0},anisotropyVector:{value:new K0},anisotropyMap:{value:null},anisotropyMapTransform:{value:new s0}}]),vertexShader:o0.meshphysical_vert,fragmentShader:o0.meshphysical_frag};var TQ={r:0,b:0,g:0},kJ=new S8,UE=new g0;function KE(J,Q,$,Z,W,Y,X){let H=new d0(0),U=Y===!0?0:1,K,G,E=null,N=0,F=null;function M(k){let z=k.isScene===!0?k.background:null;if(z&&z.isTexture)z=(k.backgroundBlurriness>0?$:Q).get(z);return z}function R(k){let z=!1,S=M(k);if(S===null)q(H,U);else if(S&&S.isColor)q(S,1),z=!0;let I=J.xr.getEnvironmentBlendMode();if(I==="additive")Z.buffers.color.setClear(0,0,0,1,X);else if(I==="alpha-blend")Z.buffers.color.setClear(0,0,0,0,X);if(J.autoClear||z)Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),J.clear(J.autoClearColor,J.autoClearDepth,J.autoClearStencil)}function O(k,z){let S=M(z);if(S&&(S.isCubeTexture||S.mapping===b6)){if(G===void 0)G=new j0(new Q9(1,1,1),new M9({name:"BackgroundCubeMaterial",uniforms:RJ(k9.backgroundCube.uniforms),vertexShader:k9.backgroundCube.vertexShader,fragmentShader:k9.backgroundCube.fragmentShader,side:f8,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),G.geometry.deleteAttribute("normal"),G.geometry.deleteAttribute("uv"),G.onBeforeRender=function(I,w,b){this.matrixWorld.copyPosition(b.matrixWorld)},Object.defineProperty(G.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),W.update(G);if(kJ.copy(z.backgroundRotation),kJ.x*=-1,kJ.y*=-1,kJ.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1)kJ.y*=-1,kJ.z*=-1;if(G.material.uniforms.envMap.value=S,G.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,G.material.uniforms.backgroundBlurriness.value=z.backgroundBlurriness,G.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,G.material.uniforms.backgroundRotation.value.setFromMatrix4(UE.makeRotationFromEuler(kJ)),G.material.toneMapped=e0.getTransfer(S.colorSpace)!==N8,E!==S||N!==S.version||F!==J.toneMapping)G.material.needsUpdate=!0,E=S,N=S.version,F=J.toneMapping;G.layers.enableAll(),k.unshift(G,G.geometry,G.material,0,0,null)}else if(S&&S.isTexture){if(K===void 0)K=new j0(new MJ(2,2),new M9({name:"BackgroundMaterial",uniforms:RJ(k9.background.uniforms),vertexShader:k9.background.vertexShader,fragmentShader:k9.background.fragmentShader,side:u9,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),K.geometry.deleteAttribute("normal"),Object.defineProperty(K.material,"map",{get:function(){return this.uniforms.t2D.value}}),W.update(K);if(K.material.uniforms.t2D.value=S,K.material.uniforms.backgroundIntensity.value=z.backgroundIntensity,K.material.toneMapped=e0.getTransfer(S.colorSpace)!==N8,S.matrixAutoUpdate===!0)S.updateMatrix();if(K.material.uniforms.uvTransform.value.copy(S.matrix),E!==S||N!==S.version||F!==J.toneMapping)K.material.needsUpdate=!0,E=S,N=S.version,F=J.toneMapping;K.layers.enableAll(),k.unshift(K,K.geometry,K.material,0,0,null)}}function q(k,z){k.getRGB(TQ,zZ(J)),Z.buffers.color.setClear(TQ.r,TQ.g,TQ.b,z,X)}function C(){if(G!==void 0)G.geometry.dispose(),G.material.dispose(),G=void 0;if(K!==void 0)K.geometry.dispose(),K.material.dispose(),K=void 0}return{getClearColor:function(){return H},setClearColor:function(k,z=1){H.set(k),U=z,q(H,U)},getClearAlpha:function(){return U},setClearAlpha:function(k){U=k,q(H,U)},render:R,addToRenderList:O,dispose:C}}function GE(J,Q){let $=J.getParameter(J.MAX_VERTEX_ATTRIBS),Z={},W=N(null),Y=W,X=!1;function H(L,_,f,d,h){let o=!1,c=E(d,f,_);if(Y!==c)Y=c,K(Y.object);if(o=F(L,d,f,h),o)M(L,d,f,h);if(h!==null)Q.update(h,J.ELEMENT_ARRAY_BUFFER);if(o||X){if(X=!1,z(L,_,f,d),h!==null)J.bindBuffer(J.ELEMENT_ARRAY_BUFFER,Q.get(h).buffer)}}function U(){return J.createVertexArray()}function K(L){return J.bindVertexArray(L)}function G(L){return J.deleteVertexArray(L)}function E(L,_,f){let d=f.wireframe===!0,h=Z[L.id];if(h===void 0)h={},Z[L.id]=h;let o=h[_.id];if(o===void 0)o={},h[_.id]=o;let c=o[d];if(c===void 0)c=N(U()),o[d]=c;return c}function N(L){let _=[],f=[],d=[];for(let h=0;h<$;h++)_[h]=0,f[h]=0,d[h]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:_,enabledAttributes:f,attributeDivisors:d,object:L,attributes:{},index:null}}function F(L,_,f,d){let h=Y.attributes,o=_.attributes,c=0,n=f.getAttributes();for(let u in n)if(n[u].location>=0){let X0=h[u],_0=o[u];if(_0===void 0){if(u==="instanceMatrix"&&L.instanceMatrix)_0=L.instanceMatrix;if(u==="instanceColor"&&L.instanceColor)_0=L.instanceColor}if(X0===void 0)return!0;if(X0.attribute!==_0)return!0;if(_0&&X0.data!==_0.data)return!0;c++}if(Y.attributesNum!==c)return!0;if(Y.index!==d)return!0;return!1}function M(L,_,f,d){let h={},o=_.attributes,c=0,n=f.getAttributes();for(let u in n)if(n[u].location>=0){let X0=o[u];if(X0===void 0){if(u==="instanceMatrix"&&L.instanceMatrix)X0=L.instanceMatrix;if(u==="instanceColor"&&L.instanceColor)X0=L.instanceColor}let _0={};if(_0.attribute=X0,X0&&X0.data)_0.data=X0.data;h[u]=_0,c++}Y.attributes=h,Y.attributesNum=c,Y.index=d}function R(){let L=Y.newAttributes;for(let _=0,f=L.length;_<f;_++)L[_]=0}function O(L){q(L,0)}function q(L,_){let{newAttributes:f,enabledAttributes:d,attributeDivisors:h}=Y;if(f[L]=1,d[L]===0)J.enableVertexAttribArray(L),d[L]=1;if(h[L]!==_)J.vertexAttribDivisor(L,_),h[L]=_}function C(){let{newAttributes:L,enabledAttributes:_}=Y;for(let f=0,d=_.length;f<d;f++)if(_[f]!==L[f])J.disableVertexAttribArray(f),_[f]=0}function k(L,_,f,d,h,o,c){if(c===!0)J.vertexAttribIPointer(L,_,f,h,o);else J.vertexAttribPointer(L,_,f,d,h,o)}function z(L,_,f,d){R();let h=d.attributes,o=f.getAttributes(),c=_.defaultAttributeValues;for(let n in o){let u=o[n];if(u.location>=0){let G0=h[n];if(G0===void 0){if(n==="instanceMatrix"&&L.instanceMatrix)G0=L.instanceMatrix;if(n==="instanceColor"&&L.instanceColor)G0=L.instanceColor}if(G0!==void 0){let{normalized:X0,itemSize:_0}=G0,S0=Q.get(G0);if(S0===void 0)continue;let{buffer:l0,type:u0,bytesPerElement:a}=S0,H0=u0===J.INT||u0===J.UNSIGNED_INT||G0.gpuType===T$;if(G0.isInterleavedBufferAttribute){let U0=G0.data,F0=U0.stride,r=G0.offset;if(U0.isInstancedInterleavedBuffer){for(let J0=0;J0<u.locationSize;J0++)q(u.location+J0,U0.meshPerAttribute);if(L.isInstancedMesh!==!0&&d._maxInstanceCount===void 0)d._maxInstanceCount=U0.meshPerAttribute*U0.count}else for(let J0=0;J0<u.locationSize;J0++)O(u.location+J0);J.bindBuffer(J.ARRAY_BUFFER,l0);for(let J0=0;J0<u.locationSize;J0++)k(u.location+J0,_0/u.locationSize,u0,X0,F0*a,(r+_0/u.locationSize*J0)*a,H0)}else{if(G0.isInstancedBufferAttribute){for(let U0=0;U0<u.locationSize;U0++)q(u.location+U0,G0.meshPerAttribute);if(L.isInstancedMesh!==!0&&d._maxInstanceCount===void 0)d._maxInstanceCount=G0.meshPerAttribute*G0.count}else for(let U0=0;U0<u.locationSize;U0++)O(u.location+U0);J.bindBuffer(J.ARRAY_BUFFER,l0);for(let U0=0;U0<u.locationSize;U0++)k(u.location+U0,_0/u.locationSize,u0,X0,_0*a,_0/u.locationSize*U0*a,H0)}}else if(c!==void 0){let X0=c[n];if(X0!==void 0)switch(X0.length){case 2:J.vertexAttrib2fv(u.location,X0);break;case 3:J.vertexAttrib3fv(u.location,X0);break;case 4:J.vertexAttrib4fv(u.location,X0);break;default:J.vertexAttrib1fv(u.location,X0)}}}}C()}function S(){b();for(let L in Z){let _=Z[L];for(let f in _){let d=_[f];for(let h in d)G(d[h].object),delete d[h];delete _[f]}delete Z[L]}}function I(L){if(Z[L.id]===void 0)return;let _=Z[L.id];for(let f in _){let d=_[f];for(let h in d)G(d[h].object),delete d[h];delete _[f]}delete Z[L.id]}function w(L){for(let _ in Z){let f=Z[_];if(f[L.id]===void 0)continue;let d=f[L.id];for(let h in d)G(d[h].object),delete d[h];delete f[L.id]}}function b(){if(V(),X=!0,Y===W)return;Y=W,K(Y.object)}function V(){W.geometry=null,W.program=null,W.wireframe=!1}return{setup:H,reset:b,resetDefaultState:V,dispose:S,releaseStatesOfGeometry:I,releaseStatesOfProgram:w,initAttributes:R,enableAttribute:O,disableUnusedAttributes:C}}function EE(J,Q,$){let Z;function W(K){Z=K}function Y(K,G){J.drawArrays(Z,K,G),$.update(G,Z,1)}function X(K,G,E){if(E===0)return;J.drawArraysInstanced(Z,K,G,E),$.update(G,Z,E)}function H(K,G,E){if(E===0)return;Q.get("WEBGL_multi_draw").multiDrawArraysWEBGL(Z,K,0,G,0,E);let F=0;for(let M=0;M<E;M++)F+=G[M];$.update(F,Z,1)}function U(K,G,E,N){if(E===0)return;let F=Q.get("WEBGL_multi_draw");if(F===null)for(let M=0;M<K.length;M++)X(K[M],G[M],N[M]);else{F.multiDrawArraysInstancedWEBGL(Z,K,0,G,0,N,0,E);let M=0;for(let R=0;R<E;R++)M+=G[R]*N[R];$.update(M,Z,1)}}this.setMode=W,this.render=Y,this.renderInstances=X,this.renderMultiDraw=H,this.renderMultiDrawInstances=U}function NE(J,Q,$,Z){let W;function Y(){if(W!==void 0)return W;if(Q.has("EXT_texture_filter_anisotropic")===!0){let w=Q.get("EXT_texture_filter_anisotropic");W=J.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else W=0;return W}function X(w){if(w!==R9&&Z.convert(w)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function H(w){let b=w===h6&&(Q.has("EXT_color_buffer_half_float")||Q.has("EXT_color_buffer_float"));if(w!==n9&&Z.convert(w)!==J.getParameter(J.IMPLEMENTATION_COLOR_READ_TYPE)&&w!==s9&&!b)return!1;return!0}function U(w){if(w==="highp"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.HIGH_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.HIGH_FLOAT).precision>0)return"highp";w="mediump"}if(w==="mediump"){if(J.getShaderPrecisionFormat(J.VERTEX_SHADER,J.MEDIUM_FLOAT).precision>0&&J.getShaderPrecisionFormat(J.FRAGMENT_SHADER,J.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let K=$.precision!==void 0?$.precision:"highp",G=U(K);if(G!==K)console.warn("THREE.WebGLRenderer:",K,"not supported, using",G,"instead."),K=G;let E=$.logarithmicDepthBuffer===!0,N=$.reversedDepthBuffer===!0&&Q.has("EXT_clip_control"),F=J.getParameter(J.MAX_TEXTURE_IMAGE_UNITS),M=J.getParameter(J.MAX_VERTEX_TEXTURE_IMAGE_UNITS),R=J.getParameter(J.MAX_TEXTURE_SIZE),O=J.getParameter(J.MAX_CUBE_MAP_TEXTURE_SIZE),q=J.getParameter(J.MAX_VERTEX_ATTRIBS),C=J.getParameter(J.MAX_VERTEX_UNIFORM_VECTORS),k=J.getParameter(J.MAX_VARYING_VECTORS),z=J.getParameter(J.MAX_FRAGMENT_UNIFORM_VECTORS),S=M>0,I=J.getParameter(J.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:Y,getMaxPrecision:U,textureFormatReadable:X,textureTypeReadable:H,precision:K,logarithmicDepthBuffer:E,reversedDepthBuffer:N,maxTextures:F,maxVertexTextures:M,maxTextureSize:R,maxCubemapSize:O,maxAttributes:q,maxVertexUniforms:C,maxVaryings:k,maxFragmentUniforms:z,vertexTextures:S,maxSamples:I}}function qE(J){let Q=this,$=null,Z=0,W=!1,Y=!1,X=new s8,H=new s0,U={value:null,needsUpdate:!1};this.uniform=U,this.numPlanes=0,this.numIntersection=0,this.init=function(E,N){let F=E.length!==0||N||Z!==0||W;return W=N,Z=E.length,F},this.beginShadows=function(){Y=!0,G(null)},this.endShadows=function(){Y=!1},this.setGlobalState=function(E,N){$=G(E,N,0)},this.setState=function(E,N,F){let{clippingPlanes:M,clipIntersection:R,clipShadows:O}=E,q=J.get(E);if(!W||M===null||M.length===0||Y&&!O)if(Y)G(null);else K();else{let C=Y?0:Z,k=C*4,z=q.clippingState||null;U.value=z,z=G(M,N,k,F);for(let S=0;S!==k;++S)z[S]=$[S];q.clippingState=z,this.numIntersection=R?this.numPlanes:0,this.numPlanes+=C}};function K(){if(U.value!==$)U.value=$,U.needsUpdate=Z>0;Q.numPlanes=Z,Q.numIntersection=0}function G(E,N,F,M){let R=E!==null?E.length:0,O=null;if(R!==0){if(O=U.value,M!==!0||O===null){let q=F+R*4,C=N.matrixWorldInverse;if(H.getNormalMatrix(C),O===null||O.length<q)O=new Float32Array(q);for(let k=0,z=F;k!==R;++k,z+=4)X.copy(E[k]).applyMatrix4(C,H),X.normal.toArray(O,z),O[z+3]=X.constant}U.value=O,U.needsUpdate=!0}return Q.numPlanes=R,Q.numIntersection=0,O}}function OE(J){let Q=new WeakMap;function $(X,H){if(H===i7)X.mapping=sJ;else if(H===a7)X.mapping=NJ;return X}function Z(X){if(X&&X.isTexture){let H=X.mapping;if(H===i7||H===a7)if(Q.has(X)){let U=Q.get(X).texture;return $(U,X.mapping)}else{let U=X.image;if(U&&U.height>0){let K=new BZ(U.height);return K.fromEquirectangularTexture(J,X),Q.set(X,K),X.addEventListener("dispose",W),$(K.texture,X.mapping)}else return null}}return X}function W(X){let H=X.target;H.removeEventListener("dispose",W);let U=Q.get(H);if(U!==void 0)Q.delete(H),U.dispose()}function Y(){Q=new WeakMap}return{get:Z,dispose:Y}}var U6=4,LX=[0.125,0.215,0.35,0.446,0.526,0.582],zJ=20,dZ=new Y6,zX=new d0,uZ=null,cZ=0,nZ=0,sZ=!1,LJ=(1+Math.sqrt(5))/2,H6=1/LJ,VX=[new T(-LJ,H6,0),new T(LJ,H6,0),new T(-H6,0,LJ),new T(H6,0,LJ),new T(0,LJ,-H6),new T(0,LJ,H6),new T(-1,1,-1),new T(1,1,-1),new T(-1,1,1),new T(1,1,1)],FE=new T;class e6{constructor(J){this._renderer=J,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(J,Q=0,$=0.1,Z=100,W={}){let{size:Y=256,position:X=FE}=W;uZ=this._renderer.getRenderTarget(),cZ=this._renderer.getActiveCubeFace(),nZ=this._renderer.getActiveMipmapLevel(),sZ=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(Y);let H=this._allocateTargets();if(H.depthBuffer=!0,this._sceneToCubeUV(J,$,Z,H,X),Q>0)this._blur(H,0,0,Q);return this._applyPMREM(H),this._cleanup(H),H}fromEquirectangular(J,Q=null){return this._fromTexture(J,Q)}fromCubemap(J,Q=null){return this._fromTexture(J,Q)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=_X(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=CX(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._dispose(),this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose()}_setSize(J){this._lodMax=Math.floor(Math.log2(J)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._pingPongRenderTarget!==null)this._pingPongRenderTarget.dispose();for(let J=0;J<this._lodPlanes.length;J++)this._lodPlanes[J].dispose()}_cleanup(J){this._renderer.setRenderTarget(uZ,cZ,nZ),this._renderer.xr.enabled=sZ,J.scissorTest=!1,AQ(J,0,0,J.width,J.height)}_fromTexture(J,Q){if(J.mapping===sJ||J.mapping===NJ)this._setSize(J.image.length===0?16:J.image[0].width||J.image[0].image.width);else this._setSize(J.image.width/4);uZ=this._renderer.getRenderTarget(),cZ=this._renderer.getActiveCubeFace(),nZ=this._renderer.getActiveMipmapLevel(),sZ=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let $=Q||this._allocateTargets();return this._textureToCubeUV(J,$),this._applyPMREM($),this._cleanup($),$}_allocateTargets(){let J=3*Math.max(this._cubeSize,112),Q=4*this._cubeSize,$={magFilter:j8,minFilter:j8,generateMipmaps:!1,type:h6,format:R9,colorSpace:h8,depthBuffer:!1},Z=BX(J,Q,$);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==J||this._pingPongRenderTarget.height!==Q){if(this._pingPongRenderTarget!==null)this._dispose();this._pingPongRenderTarget=BX(J,Q,$);let{_lodMax:W}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=RE(W)),this._blurMaterial=ME(W,J,Q)}return Z}_compileMaterial(J){let Q=new j0(this._lodPlanes[0],J);this._renderer.compile(Q,dZ)}_sceneToCubeUV(J,Q,$,Z,W){let H=new z8(90,1,Q,$),U=[1,-1,1,1,1,1],K=[1,1,1,-1,-1,-1],G=this._renderer,E=G.autoClear,N=G.toneMapping;if(G.getClearColor(zX),G.toneMapping=T9,G.autoClear=!1,G.state.buffers.depth.getReversed())G.setRenderTarget(Z),G.clearDepth(),G.setRenderTarget(null);let M=new D8({name:"PMREM.Background",side:f8,depthWrite:!1,depthTest:!1}),R=new j0(new Q9,M),O=!1,q=J.background;if(q){if(q.isColor)M.color.copy(q),J.background=null,O=!0}else M.color.copy(zX),O=!0;for(let C=0;C<6;C++){let k=C%3;if(k===0)H.up.set(0,U[C],0),H.position.set(W.x,W.y,W.z),H.lookAt(W.x+K[C],W.y,W.z);else if(k===1)H.up.set(0,0,U[C]),H.position.set(W.x,W.y,W.z),H.lookAt(W.x,W.y+K[C],W.z);else H.up.set(0,U[C],0),H.position.set(W.x,W.y,W.z),H.lookAt(W.x,W.y,W.z+K[C]);let z=this._cubeSize;if(AQ(Z,k*z,C>2?z:0,z,z),G.setRenderTarget(Z),O)G.render(R,H);G.render(J,H)}R.geometry.dispose(),R.material.dispose(),G.toneMapping=N,G.autoClear=E,J.background=q}_textureToCubeUV(J,Q){let $=this._renderer,Z=J.mapping===sJ||J.mapping===NJ;if(Z){if(this._cubemapMaterial===null)this._cubemapMaterial=_X();this._cubemapMaterial.uniforms.flipEnvMap.value=J.isRenderTargetTexture===!1?-1:1}else if(this._equirectMaterial===null)this._equirectMaterial=CX();let W=Z?this._cubemapMaterial:this._equirectMaterial,Y=new j0(this._lodPlanes[0],W),X=W.uniforms;X.envMap.value=J;let H=this._cubeSize;AQ(Q,0,0,3*H,2*H),$.setRenderTarget(Q),$.render(Y,dZ)}_applyPMREM(J){let Q=this._renderer,$=Q.autoClear;Q.autoClear=!1;let Z=this._lodPlanes.length;for(let W=1;W<Z;W++){let Y=Math.sqrt(this._sigmas[W]*this._sigmas[W]-this._sigmas[W-1]*this._sigmas[W-1]),X=VX[(Z-W-1)%VX.length];this._blur(J,W-1,W,Y,X)}Q.autoClear=$}_blur(J,Q,$,Z,W){let Y=this._pingPongRenderTarget;this._halfBlur(J,Y,Q,$,Z,"latitudinal",W),this._halfBlur(Y,J,$,$,Z,"longitudinal",W)}_halfBlur(J,Q,$,Z,W,Y,X){let H=this._renderer,U=this._blurMaterial;if(Y!=="latitudinal"&&Y!=="longitudinal")console.error("blur direction must be either latitudinal or longitudinal!");let K=3,G=new j0(this._lodPlanes[Z],U),E=U.uniforms,N=this._sizeLods[$]-1,F=isFinite(W)?Math.PI/(2*N):2*Math.PI/(2*zJ-1),M=W/F,R=isFinite(W)?1+Math.floor(K*M):zJ;if(R>zJ)console.warn(`sigmaRadians, ${W}, is too large and will clip, as it requested ${R} samples when the maximum is set to ${zJ}`);let O=[],q=0;for(let I=0;I<zJ;++I){let w=I/M,b=Math.exp(-w*w/2);if(O.push(b),I===0)q+=b;else if(I<R)q+=2*b}for(let I=0;I<O.length;I++)O[I]=O[I]/q;if(E.envMap.value=J.texture,E.samples.value=R,E.weights.value=O,E.latitudinal.value=Y==="latitudinal",X)E.poleAxis.value=X;let{_lodMax:C}=this;E.dTheta.value=F,E.mipInt.value=C-$;let k=this._sizeLods[Z],z=3*k*(Z>C-U6?Z-C+U6:0),S=4*(this._cubeSize-k);AQ(Q,z,S,3*k,2*k),H.setRenderTarget(Q),H.render(G,dZ)}}function RE(J){let Q=[],$=[],Z=[],W=J,Y=J-U6+1+LX.length;for(let X=0;X<Y;X++){let H=Math.pow(2,W);$.push(H);let U=1/H;if(X>J-U6)U=LX[X-J+U6-1];else if(X===0)U=0;Z.push(U);let K=1/(H-2),G=-K,E=1+K,N=[G,G,E,G,E,E,G,G,E,E,G,E],F=6,M=6,R=3,O=2,q=1,C=new Float32Array(R*M*F),k=new Float32Array(O*M*F),z=new Float32Array(q*M*F);for(let I=0;I<F;I++){let w=I%3*2/3-1,b=I>2?0:-1,V=[w,b,0,w+0.6666666666666666,b,0,w+0.6666666666666666,b+1,0,w,b,0,w+0.6666666666666666,b+1,0,w,b+1,0];C.set(V,R*M*I),k.set(N,O*M*I);let L=[I,I,I,I,I,I];z.set(L,q*M*I)}let S=new w8;if(S.setAttribute("position",new V8(C,R)),S.setAttribute("uv",new V8(k,O)),S.setAttribute("faceIndex",new V8(z,q)),Q.push(S),W>U6)W--}return{lodPlanes:Q,sizeLods:$,sigmas:Z}}function BX(J,Q,$){let Z=new j9(J,Q,$);return Z.texture.mapping=b6,Z.texture.name="PMREM.cubeUv",Z.scissorTest=!0,Z}function AQ(J,Q,$,Z,W){J.viewport.set(Q,$,Z,W),J.scissor.set(Q,$,Z,W)}function ME(J,Q,$){let Z=new Float32Array(zJ),W=new T(0,1,0);return new M9({name:"SphericalGaussianBlur",defines:{n:zJ,CUBEUV_TEXEL_WIDTH:1/Q,CUBEUV_TEXEL_HEIGHT:1/$,CUBEUV_MAX_MIP:`${J}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:Z},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:W}},vertexShader:aZ(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:c9,depthTest:!1,depthWrite:!1})}function CX(){return new M9({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:aZ(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:c9,depthTest:!1,depthWrite:!1})}function _X(){return new M9({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:aZ(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:c9,depthTest:!1,depthWrite:!1})}function aZ(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function kE(J){let Q=new WeakMap,$=null;function Z(H){if(H&&H.isTexture){let U=H.mapping,K=U===i7||U===a7,G=U===sJ||U===NJ;if(K||G){let E=Q.get(H),N=E!==void 0?E.texture.pmremVersion:0;if(H.isRenderTargetTexture&&H.pmremVersion!==N){if($===null)$=new e6(J);return E=K?$.fromEquirectangular(H,E):$.fromCubemap(H,E),E.texture.pmremVersion=H.pmremVersion,Q.set(H,E),E.texture}else if(E!==void 0)return E.texture;else{let F=H.image;if(K&&F&&F.height>0||G&&F&&W(F)){if($===null)$=new e6(J);return E=K?$.fromEquirectangular(H):$.fromCubemap(H),E.texture.pmremVersion=H.pmremVersion,Q.set(H,E),H.addEventListener("dispose",Y),E.texture}else return null}}}return H}function W(H){let U=0,K=6;for(let G=0;G<K;G++)if(H[G]!==void 0)U++;return U===K}function Y(H){let U=H.target;U.removeEventListener("dispose",Y);let K=Q.get(U);if(K!==void 0)Q.delete(U),K.dispose()}function X(){if(Q=new WeakMap,$!==null)$.dispose(),$=null}return{get:Z,dispose:X}}function DE(J){let Q={};function $(Z){if(Q[Z]!==void 0)return Q[Z];let W;switch(Z){case"WEBGL_depth_texture":W=J.getExtension("WEBGL_depth_texture")||J.getExtension("MOZ_WEBGL_depth_texture")||J.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":W=J.getExtension("EXT_texture_filter_anisotropic")||J.getExtension("MOZ_EXT_texture_filter_anisotropic")||J.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":W=J.getExtension("WEBGL_compressed_texture_s3tc")||J.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||J.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":W=J.getExtension("WEBGL_compressed_texture_pvrtc")||J.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:W=J.getExtension(Z)}return Q[Z]=W,W}return{has:function(Z){return $(Z)!==null},init:function(){$("EXT_color_buffer_float"),$("WEBGL_clip_cull_distance"),$("OES_texture_float_linear"),$("EXT_color_buffer_half_float"),$("WEBGL_multisampled_render_to_texture"),$("WEBGL_render_shared_exponent")},get:function(Z){let W=$(Z);if(W===null)uJ("THREE.WebGLRenderer: "+Z+" extension not supported.");return W}}}function LE(J,Q,$,Z){let W={},Y=new WeakMap;function X(E){let N=E.target;if(N.index!==null)Q.remove(N.index);for(let M in N.attributes)Q.remove(N.attributes[M]);N.removeEventListener("dispose",X),delete W[N.id];let F=Y.get(N);if(F)Q.remove(F),Y.delete(N);if(Z.releaseStatesOfGeometry(N),N.isInstancedBufferGeometry===!0)delete N._maxInstanceCount;$.memory.geometries--}function H(E,N){if(W[N.id]===!0)return N;return N.addEventListener("dispose",X),W[N.id]=!0,$.memory.geometries++,N}function U(E){let N=E.attributes;for(let F in N)Q.update(N[F],J.ARRAY_BUFFER)}function K(E){let N=[],F=E.index,M=E.attributes.position,R=0;if(F!==null){let C=F.array;R=F.version;for(let k=0,z=C.length;k<z;k+=3){let S=C[k+0],I=C[k+1],w=C[k+2];N.push(S,I,I,w,w,S)}}else if(M!==void 0){let C=M.array;R=M.version;for(let k=0,z=C.length/3-1;k<z;k+=3){let S=k+0,I=k+1,w=k+2;N.push(S,I,I,w,w,S)}}else return;let O=new((MZ(N))?UQ:HQ)(N,1);O.version=R;let q=Y.get(E);if(q)Q.remove(q);Y.set(E,O)}function G(E){let N=Y.get(E);if(N){let F=E.index;if(F!==null){if(N.version<F.version)K(E)}}else K(E);return Y.get(E)}return{get:H,update:U,getWireframeAttribute:G}}function zE(J,Q,$){let Z;function W(N){Z=N}let Y,X;function H(N){Y=N.type,X=N.bytesPerElement}function U(N,F){J.drawElements(Z,F,Y,N*X),$.update(F,Z,1)}function K(N,F,M){if(M===0)return;J.drawElementsInstanced(Z,F,Y,N*X,M),$.update(F,Z,M)}function G(N,F,M){if(M===0)return;Q.get("WEBGL_multi_draw").multiDrawElementsWEBGL(Z,F,0,Y,N,0,M);let O=0;for(let q=0;q<M;q++)O+=F[q];$.update(O,Z,1)}function E(N,F,M,R){if(M===0)return;let O=Q.get("WEBGL_multi_draw");if(O===null)for(let q=0;q<N.length;q++)K(N[q]/X,F[q],R[q]);else{O.multiDrawElementsInstancedWEBGL(Z,F,0,Y,N,0,R,0,M);let q=0;for(let C=0;C<M;C++)q+=F[C]*R[C];$.update(q,Z,1)}}this.setMode=W,this.setIndex=H,this.render=U,this.renderInstances=K,this.renderMultiDraw=G,this.renderMultiDrawInstances=E}function VE(J){let Q={geometries:0,textures:0},$={frame:0,calls:0,triangles:0,points:0,lines:0};function Z(Y,X,H){switch($.calls++,X){case J.TRIANGLES:$.triangles+=H*(Y/3);break;case J.LINES:$.lines+=H*(Y/2);break;case J.LINE_STRIP:$.lines+=H*(Y-1);break;case J.LINE_LOOP:$.lines+=H*Y;break;case J.POINTS:$.points+=H*Y;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",X);break}}function W(){$.calls=0,$.triangles=0,$.points=0,$.lines=0}return{memory:Q,render:$,programs:null,autoReset:!0,reset:W,update:Z}}function BE(J,Q,$){let Z=new WeakMap,W=new $8;function Y(X,H,U){let K=X.morphTargetInfluences,G=H.morphAttributes.position||H.morphAttributes.normal||H.morphAttributes.color,E=G!==void 0?G.length:0,N=Z.get(H);if(N===void 0||N.count!==E){let V=function(){w.dispose(),Z.delete(H),H.removeEventListener("dispose",V)};if(N!==void 0)N.texture.dispose();let F=H.morphAttributes.position!==void 0,M=H.morphAttributes.normal!==void 0,R=H.morphAttributes.color!==void 0,O=H.morphAttributes.position||[],q=H.morphAttributes.normal||[],C=H.morphAttributes.color||[],k=0;if(F===!0)k=1;if(M===!0)k=2;if(R===!0)k=3;let z=H.attributes.position.count*k,S=1;if(z>Q.maxTextureSize)S=Math.ceil(z/Q.maxTextureSize),z=Q.maxTextureSize;let I=new Float32Array(z*S*4*E),w=new XQ(I,z,S,E);w.type=s9,w.needsUpdate=!0;let b=k*4;for(let L=0;L<E;L++){let _=O[L],f=q[L],d=C[L],h=z*S*4*L;for(let o=0;o<_.count;o++){let c=o*b;if(F===!0)W.fromBufferAttribute(_,o),I[h+c+0]=W.x,I[h+c+1]=W.y,I[h+c+2]=W.z,I[h+c+3]=0;if(M===!0)W.fromBufferAttribute(f,o),I[h+c+4]=W.x,I[h+c+5]=W.y,I[h+c+6]=W.z,I[h+c+7]=0;if(R===!0)W.fromBufferAttribute(d,o),I[h+c+8]=W.x,I[h+c+9]=W.y,I[h+c+10]=W.z,I[h+c+11]=d.itemSize===4?W.w:1}}N={count:E,texture:w,size:new K0(z,S)},Z.set(H,N),H.addEventListener("dispose",V)}if(X.isInstancedMesh===!0&&X.morphTexture!==null)U.getUniforms().setValue(J,"morphTexture",X.morphTexture,$);else{let F=0;for(let R=0;R<K.length;R++)F+=K[R];let M=H.morphTargetsRelative?1:1-F;U.getUniforms().setValue(J,"morphTargetBaseInfluence",M),U.getUniforms().setValue(J,"morphTargetInfluences",K)}U.getUniforms().setValue(J,"morphTargetsTexture",N.texture,$),U.getUniforms().setValue(J,"morphTargetsTextureSize",N.size)}return{update:Y}}function CE(J,Q,$,Z){let W=new WeakMap;function Y(U){let K=Z.render.frame,G=U.geometry,E=Q.get(U,G);if(W.get(E)!==K)Q.update(E),W.set(E,K);if(U.isInstancedMesh){if(U.hasEventListener("dispose",H)===!1)U.addEventListener("dispose",H);if(W.get(U)!==K){if($.update(U.instanceMatrix,J.ARRAY_BUFFER),U.instanceColor!==null)$.update(U.instanceColor,J.ARRAY_BUFFER);W.set(U,K)}}if(U.isSkinnedMesh){let N=U.skeleton;if(W.get(N)!==K)N.update(),W.set(N,K)}return E}function X(){W=new WeakMap}function H(U){let K=U.target;if(K.removeEventListener("dispose",H),$.remove(K.instanceMatrix),K.instanceColor!==null)$.remove(K.instanceColor)}return{update:Y,dispose:X}}var uX=new k8,IX=new RQ(1,1),cX=new XQ,nX=new LZ,sX=new GQ,PX=[],wX=[],TX=new Float32Array(16),AX=new Float32Array(9),SX=new Float32Array(4);function K6(J,Q,$){let Z=J[0];if(Z<=0||Z>0)return J;let W=Q*$,Y=PX[W];if(Y===void 0)Y=new Float32Array(W),PX[W]=Y;if(Q!==0){Z.toArray(Y,0);for(let X=1,H=0;X!==Q;++X)H+=$,J[X].toArray(Y,H)}return Y}function _8(J,Q){if(J.length!==Q.length)return!1;for(let $=0,Z=J.length;$<Z;$++)if(J[$]!==Q[$])return!1;return!0}function I8(J,Q){for(let $=0,Z=Q.length;$<Z;$++)J[$]=Q[$]}function jQ(J,Q){let $=wX[Q];if($===void 0)$=new Int32Array(Q),wX[Q]=$;for(let Z=0;Z!==Q;++Z)$[Z]=J.allocateTextureUnit();return $}function _E(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1f(this.addr,Q),$[0]=Q}function IE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2f(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(_8($,Q))return;J.uniform2fv(this.addr,Q),I8($,Q)}}function PE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3f(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else if(Q.r!==void 0){if($[0]!==Q.r||$[1]!==Q.g||$[2]!==Q.b)J.uniform3f(this.addr,Q.r,Q.g,Q.b),$[0]=Q.r,$[1]=Q.g,$[2]=Q.b}else{if(_8($,Q))return;J.uniform3fv(this.addr,Q),I8($,Q)}}function wE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4f(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(_8($,Q))return;J.uniform4fv(this.addr,Q),I8($,Q)}}function TE(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(_8($,Q))return;J.uniformMatrix2fv(this.addr,!1,Q),I8($,Q)}else{if(_8($,Z))return;SX.set(Z),J.uniformMatrix2fv(this.addr,!1,SX),I8($,Z)}}function AE(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(_8($,Q))return;J.uniformMatrix3fv(this.addr,!1,Q),I8($,Q)}else{if(_8($,Z))return;AX.set(Z),J.uniformMatrix3fv(this.addr,!1,AX),I8($,Z)}}function SE(J,Q){let $=this.cache,Z=Q.elements;if(Z===void 0){if(_8($,Q))return;J.uniformMatrix4fv(this.addr,!1,Q),I8($,Q)}else{if(_8($,Z))return;TX.set(Z),J.uniformMatrix4fv(this.addr,!1,TX),I8($,Z)}}function jE(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1i(this.addr,Q),$[0]=Q}function yE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2i(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(_8($,Q))return;J.uniform2iv(this.addr,Q),I8($,Q)}}function vE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3i(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(_8($,Q))return;J.uniform3iv(this.addr,Q),I8($,Q)}}function bE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4i(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(_8($,Q))return;J.uniform4iv(this.addr,Q),I8($,Q)}}function fE(J,Q){let $=this.cache;if($[0]===Q)return;J.uniform1ui(this.addr,Q),$[0]=Q}function hE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y)J.uniform2ui(this.addr,Q.x,Q.y),$[0]=Q.x,$[1]=Q.y}else{if(_8($,Q))return;J.uniform2uiv(this.addr,Q),I8($,Q)}}function xE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z)J.uniform3ui(this.addr,Q.x,Q.y,Q.z),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z}else{if(_8($,Q))return;J.uniform3uiv(this.addr,Q),I8($,Q)}}function gE(J,Q){let $=this.cache;if(Q.x!==void 0){if($[0]!==Q.x||$[1]!==Q.y||$[2]!==Q.z||$[3]!==Q.w)J.uniform4ui(this.addr,Q.x,Q.y,Q.z,Q.w),$[0]=Q.x,$[1]=Q.y,$[2]=Q.z,$[3]=Q.w}else{if(_8($,Q))return;J.uniform4uiv(this.addr,Q),I8($,Q)}}function pE(J,Q,$){let Z=this.cache,W=$.allocateTextureUnit();if(Z[0]!==W)J.uniform1i(this.addr,W),Z[0]=W;let Y;if(this.type===J.SAMPLER_2D_SHADOW)IX.compareFunction=NZ,Y=IX;else Y=uX;$.setTexture2D(Q||Y,W)}function lE(J,Q,$){let Z=this.cache,W=$.allocateTextureUnit();if(Z[0]!==W)J.uniform1i(this.addr,W),Z[0]=W;$.setTexture3D(Q||nX,W)}function mE(J,Q,$){let Z=this.cache,W=$.allocateTextureUnit();if(Z[0]!==W)J.uniform1i(this.addr,W),Z[0]=W;$.setTextureCube(Q||sX,W)}function dE(J,Q,$){let Z=this.cache,W=$.allocateTextureUnit();if(Z[0]!==W)J.uniform1i(this.addr,W),Z[0]=W;$.setTexture2DArray(Q||cX,W)}function uE(J){switch(J){case 5126:return _E;case 35664:return IE;case 35665:return PE;case 35666:return wE;case 35674:return TE;case 35675:return AE;case 35676:return SE;case 5124:case 35670:return jE;case 35667:case 35671:return yE;case 35668:case 35672:return vE;case 35669:case 35673:return bE;case 5125:return fE;case 36294:return hE;case 36295:return xE;case 36296:return gE;case 35678:case 36198:case 36298:case 36306:case 35682:return pE;case 35679:case 36299:case 36307:return lE;case 35680:case 36300:case 36308:case 36293:return mE;case 36289:case 36303:case 36311:case 36292:return dE}}function cE(J,Q){J.uniform1fv(this.addr,Q)}function nE(J,Q){let $=K6(Q,this.size,2);J.uniform2fv(this.addr,$)}function sE(J,Q){let $=K6(Q,this.size,3);J.uniform3fv(this.addr,$)}function oE(J,Q){let $=K6(Q,this.size,4);J.uniform4fv(this.addr,$)}function iE(J,Q){let $=K6(Q,this.size,4);J.uniformMatrix2fv(this.addr,!1,$)}function aE(J,Q){let $=K6(Q,this.size,9);J.uniformMatrix3fv(this.addr,!1,$)}function rE(J,Q){let $=K6(Q,this.size,16);J.uniformMatrix4fv(this.addr,!1,$)}function tE(J,Q){J.uniform1iv(this.addr,Q)}function eE(J,Q){J.uniform2iv(this.addr,Q)}function J5(J,Q){J.uniform3iv(this.addr,Q)}function Q5(J,Q){J.uniform4iv(this.addr,Q)}function $5(J,Q){J.uniform1uiv(this.addr,Q)}function Z5(J,Q){J.uniform2uiv(this.addr,Q)}function W5(J,Q){J.uniform3uiv(this.addr,Q)}function Y5(J,Q){J.uniform4uiv(this.addr,Q)}function X5(J,Q,$){let Z=this.cache,W=Q.length,Y=jQ($,W);if(!_8(Z,Y))J.uniform1iv(this.addr,Y),I8(Z,Y);for(let X=0;X!==W;++X)$.setTexture2D(Q[X]||uX,Y[X])}function H5(J,Q,$){let Z=this.cache,W=Q.length,Y=jQ($,W);if(!_8(Z,Y))J.uniform1iv(this.addr,Y),I8(Z,Y);for(let X=0;X!==W;++X)$.setTexture3D(Q[X]||nX,Y[X])}function U5(J,Q,$){let Z=this.cache,W=Q.length,Y=jQ($,W);if(!_8(Z,Y))J.uniform1iv(this.addr,Y),I8(Z,Y);for(let X=0;X!==W;++X)$.setTextureCube(Q[X]||sX,Y[X])}function K5(J,Q,$){let Z=this.cache,W=Q.length,Y=jQ($,W);if(!_8(Z,Y))J.uniform1iv(this.addr,Y),I8(Z,Y);for(let X=0;X!==W;++X)$.setTexture2DArray(Q[X]||cX,Y[X])}function G5(J){switch(J){case 5126:return cE;case 35664:return nE;case 35665:return sE;case 35666:return oE;case 35674:return iE;case 35675:return aE;case 35676:return rE;case 5124:case 35670:return tE;case 35667:case 35671:return eE;case 35668:case 35672:return J5;case 35669:case 35673:return Q5;case 5125:return $5;case 36294:return Z5;case 36295:return W5;case 36296:return Y5;case 35678:case 36198:case 36298:case 36306:case 35682:return X5;case 35679:case 36299:case 36307:return H5;case 35680:case 36300:case 36308:case 36293:return U5;case 36289:case 36303:case 36311:case 36292:return K5}}class oX{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.setValue=uE(Q.type)}}class iX{constructor(J,Q,$){this.id=J,this.addr=$,this.cache=[],this.type=Q.type,this.size=Q.size,this.setValue=G5(Q.type)}}class aX{constructor(J){this.id=J,this.seq=[],this.map={}}setValue(J,Q,$){let Z=this.seq;for(let W=0,Y=Z.length;W!==Y;++W){let X=Z[W];X.setValue(J,Q[X.id],$)}}}var oZ=/(\w+)(\])?(\[|\.)?/g;function jX(J,Q){J.seq.push(Q),J.map[Q.id]=Q}function E5(J,Q,$){let Z=J.name,W=Z.length;oZ.lastIndex=0;while(!0){let Y=oZ.exec(Z),X=oZ.lastIndex,H=Y[1],U=Y[2]==="]",K=Y[3];if(U)H=H|0;if(K===void 0||K==="["&&X+2===W){jX($,K===void 0?new oX(H,J,Q):new iX(H,J,Q));break}else{let E=$.map[H];if(E===void 0)E=new aX(H),jX($,E);$=E}}}class t6{constructor(J,Q){this.seq=[],this.map={};let $=J.getProgramParameter(Q,J.ACTIVE_UNIFORMS);for(let Z=0;Z<$;++Z){let W=J.getActiveUniform(Q,Z),Y=J.getUniformLocation(Q,W.name);E5(W,Y,this)}}setValue(J,Q,$,Z){let W=this.map[Q];if(W!==void 0)W.setValue(J,$,Z)}setOptional(J,Q,$){let Z=Q[$];if(Z!==void 0)this.setValue(J,$,Z)}static upload(J,Q,$,Z){for(let W=0,Y=Q.length;W!==Y;++W){let X=Q[W],H=$[X.id];if(H.needsUpdate!==!1)X.setValue(J,H.value,Z)}}static seqWithValue(J,Q){let $=[];for(let Z=0,W=J.length;Z!==W;++Z){let Y=J[Z];if(Y.id in Q)$.push(Y)}return $}}function yX(J,Q,$){let Z=J.createShader(Q);return J.shaderSource(Z,$),J.compileShader(Z),Z}var N5=37297,q5=0;function O5(J,Q){let $=J.split(`
`),Z=[],W=Math.max(Q-6,0),Y=Math.min(Q+6,$.length);for(let X=W;X<Y;X++){let H=X+1;Z.push(`${H===Q?">":" "} ${H}: ${$[X]}`)}return Z.join(`
`)}var vX=new s0;function F5(J){e0._getMatrix(vX,e0.workingColorSpace,J);let Q=`mat3( ${vX.elements.map(($)=>$.toFixed(4))} )`;switch(e0.getTransfer(J)){case EZ:return[Q,"LinearTransferOETF"];case N8:return[Q,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",J),[Q,"LinearTransferOETF"]}}function bX(J,Q,$){let Z=J.getShaderParameter(Q,J.COMPILE_STATUS),Y=(J.getShaderInfoLog(Q)||"").trim();if(Z&&Y==="")return"";let X=/ERROR: 0:(\d+)/.exec(Y);if(X){let H=parseInt(X[1]);return $.toUpperCase()+`

`+Y+`

`+O5(J.getShaderSource(Q),H)}else return Y}function R5(J,Q){let $=F5(Q);return[`vec4 ${J}( vec4 value ) {`,`	return ${$[1]}( vec4( value.rgb * ${$[0]}, value.a ) );`,"}"].join(`
`)}function M5(J,Q){let $;switch(Q){case yY:$="Linear";break;case vY:$="Reinhard";break;case bY:$="Cineon";break;case fY:$="ACESFilmic";break;case xY:$="AgX";break;case gY:$="Neutral";break;case hY:$="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",Q),$="Linear"}return"vec3 "+J+"( vec3 color ) { return "+$+"ToneMapping( color ); }"}var SQ=new T;function k5(){e0.getLuminanceCoefficients(SQ);let J=SQ.x.toFixed(4),Q=SQ.y.toFixed(4),$=SQ.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${J}, ${Q}, ${$} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function D5(J){return[J.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",J.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(r6).join(`
`)}function L5(J){let Q=[];for(let $ in J){let Z=J[$];if(Z===!1)continue;Q.push("#define "+$+" "+Z)}return Q.join(`
`)}function z5(J,Q){let $={},Z=J.getProgramParameter(Q,J.ACTIVE_ATTRIBUTES);for(let W=0;W<Z;W++){let Y=J.getActiveAttrib(Q,W),X=Y.name,H=1;if(Y.type===J.FLOAT_MAT2)H=2;if(Y.type===J.FLOAT_MAT3)H=3;if(Y.type===J.FLOAT_MAT4)H=4;$[X]={type:Y.type,location:J.getAttribLocation(Q,X),locationSize:H}}return $}function r6(J){return J!==""}function fX(J,Q){let $=Q.numSpotLightShadows+Q.numSpotLightMaps-Q.numSpotLightShadowsWithMaps;return J.replace(/NUM_DIR_LIGHTS/g,Q.numDirLights).replace(/NUM_SPOT_LIGHTS/g,Q.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,Q.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,$).replace(/NUM_RECT_AREA_LIGHTS/g,Q.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,Q.numPointLights).replace(/NUM_HEMI_LIGHTS/g,Q.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,Q.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,Q.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,Q.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,Q.numPointLightShadows)}function hX(J,Q){return J.replace(/NUM_CLIPPING_PLANES/g,Q.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,Q.numClippingPlanes-Q.numClipIntersection)}var V5=/^[ \t]*#include +<([\w\d./]+)>/gm;function iZ(J){return J.replace(V5,C5)}var B5=new Map;function C5(J,Q){let $=o0[Q];if($===void 0){let Z=B5.get(Q);if(Z!==void 0)$=o0[Z],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',Q,Z);else throw Error("Can not resolve #include <"+Q+">")}return iZ($)}var _5=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xX(J){return J.replace(_5,I5)}function I5(J,Q,$,Z){let W="";for(let Y=parseInt(Q);Y<parseInt($);Y++)W+=Z.replace(/\[\s*i\s*\]/g,"[ "+Y+" ]").replace(/UNROLLED_LOOP_INDEX/g,Y);return W}function gX(J){let Q=`precision ${J.precision} float;
	precision ${J.precision} int;
	precision ${J.precision} sampler2D;
	precision ${J.precision} samplerCube;
	precision ${J.precision} sampler3D;
	precision ${J.precision} sampler2DArray;
	precision ${J.precision} sampler2DShadow;
	precision ${J.precision} samplerCubeShadow;
	precision ${J.precision} sampler2DArrayShadow;
	precision ${J.precision} isampler2D;
	precision ${J.precision} isampler3D;
	precision ${J.precision} isamplerCube;
	precision ${J.precision} isampler2DArray;
	precision ${J.precision} usampler2D;
	precision ${J.precision} usampler3D;
	precision ${J.precision} usamplerCube;
	precision ${J.precision} usampler2DArray;
	`;if(J.precision==="highp")Q+=`
#define HIGH_PRECISION`;else if(J.precision==="mediump")Q+=`
#define MEDIUM_PRECISION`;else if(J.precision==="lowp")Q+=`
#define LOW_PRECISION`;return Q}function P5(J){let Q="SHADOWMAP_TYPE_BASIC";if(J.shadowMapType===_$)Q="SHADOWMAP_TYPE_PCF";else if(J.shadowMapType===KY)Q="SHADOWMAP_TYPE_PCF_SOFT";else if(J.shadowMapType===F9)Q="SHADOWMAP_TYPE_VSM";return Q}function w5(J){let Q="ENVMAP_TYPE_CUBE";if(J.envMap)switch(J.envMapMode){case sJ:case NJ:Q="ENVMAP_TYPE_CUBE";break;case b6:Q="ENVMAP_TYPE_CUBE_UV";break}return Q}function T5(J){let Q="ENVMAP_MODE_REFLECTION";if(J.envMap)switch(J.envMapMode){case NJ:Q="ENVMAP_MODE_REFRACTION";break}return Q}function A5(J){let Q="ENVMAP_BLENDING_NONE";if(J.envMap)switch(J.combine){case AY:Q="ENVMAP_BLENDING_MULTIPLY";break;case SY:Q="ENVMAP_BLENDING_MIX";break;case jY:Q="ENVMAP_BLENDING_ADD";break}return Q}function S5(J){let Q=J.envMapCubeUVHeight;if(Q===null)return null;let $=Math.log2(Q)-2,Z=1/Q;return{texelWidth:1/(3*Math.max(Math.pow(2,$),112)),texelHeight:Z,maxMip:$}}function j5(J,Q,$,Z){let W=J.getContext(),Y=$.defines,X=$.vertexShader,H=$.fragmentShader,U=P5($),K=w5($),G=T5($),E=A5($),N=S5($),F=D5($),M=L5(Y),R=W.createProgram(),O,q,C=$.glslVersion?"#version "+$.glslVersion+`
`:"";if($.isRawShaderMaterial){if(O=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,M].filter(r6).join(`
`),O.length>0)O+=`
`;if(q=["#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,M].filter(r6).join(`
`),q.length>0)q+=`
`}else O=[gX($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,M,$.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",$.batching?"#define USE_BATCHING":"",$.batchingColor?"#define USE_BATCHING_COLOR":"",$.instancing?"#define USE_INSTANCING":"",$.instancingColor?"#define USE_INSTANCING_COLOR":"",$.instancingMorph?"#define USE_INSTANCING_MORPH":"",$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.map?"#define USE_MAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+G:"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.displacementMap?"#define USE_DISPLACEMENTMAP":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.mapUv?"#define MAP_UV "+$.mapUv:"",$.alphaMapUv?"#define ALPHAMAP_UV "+$.alphaMapUv:"",$.lightMapUv?"#define LIGHTMAP_UV "+$.lightMapUv:"",$.aoMapUv?"#define AOMAP_UV "+$.aoMapUv:"",$.emissiveMapUv?"#define EMISSIVEMAP_UV "+$.emissiveMapUv:"",$.bumpMapUv?"#define BUMPMAP_UV "+$.bumpMapUv:"",$.normalMapUv?"#define NORMALMAP_UV "+$.normalMapUv:"",$.displacementMapUv?"#define DISPLACEMENTMAP_UV "+$.displacementMapUv:"",$.metalnessMapUv?"#define METALNESSMAP_UV "+$.metalnessMapUv:"",$.roughnessMapUv?"#define ROUGHNESSMAP_UV "+$.roughnessMapUv:"",$.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+$.anisotropyMapUv:"",$.clearcoatMapUv?"#define CLEARCOATMAP_UV "+$.clearcoatMapUv:"",$.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+$.clearcoatNormalMapUv:"",$.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+$.clearcoatRoughnessMapUv:"",$.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+$.iridescenceMapUv:"",$.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+$.iridescenceThicknessMapUv:"",$.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+$.sheenColorMapUv:"",$.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+$.sheenRoughnessMapUv:"",$.specularMapUv?"#define SPECULARMAP_UV "+$.specularMapUv:"",$.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+$.specularColorMapUv:"",$.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+$.specularIntensityMapUv:"",$.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+$.transmissionMapUv:"",$.thicknessMapUv?"#define THICKNESSMAP_UV "+$.thicknessMapUv:"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.flatShading?"#define FLAT_SHADED":"",$.skinning?"#define USE_SKINNING":"",$.morphTargets?"#define USE_MORPHTARGETS":"",$.morphNormals&&$.flatShading===!1?"#define USE_MORPHNORMALS":"",$.morphColors?"#define USE_MORPHCOLORS":"",$.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+$.morphTextureStride:"",$.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+$.morphTargetsCount:"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+U:"",$.sizeAttenuation?"#define USE_SIZEATTENUATION":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(r6).join(`
`),q=[gX($),"#define SHADER_TYPE "+$.shaderType,"#define SHADER_NAME "+$.shaderName,M,$.useFog&&$.fog?"#define USE_FOG":"",$.useFog&&$.fogExp2?"#define FOG_EXP2":"",$.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",$.map?"#define USE_MAP":"",$.matcap?"#define USE_MATCAP":"",$.envMap?"#define USE_ENVMAP":"",$.envMap?"#define "+K:"",$.envMap?"#define "+G:"",$.envMap?"#define "+E:"",N?"#define CUBEUV_TEXEL_WIDTH "+N.texelWidth:"",N?"#define CUBEUV_TEXEL_HEIGHT "+N.texelHeight:"",N?"#define CUBEUV_MAX_MIP "+N.maxMip+".0":"",$.lightMap?"#define USE_LIGHTMAP":"",$.aoMap?"#define USE_AOMAP":"",$.bumpMap?"#define USE_BUMPMAP":"",$.normalMap?"#define USE_NORMALMAP":"",$.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",$.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",$.emissiveMap?"#define USE_EMISSIVEMAP":"",$.anisotropy?"#define USE_ANISOTROPY":"",$.anisotropyMap?"#define USE_ANISOTROPYMAP":"",$.clearcoat?"#define USE_CLEARCOAT":"",$.clearcoatMap?"#define USE_CLEARCOATMAP":"",$.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",$.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",$.dispersion?"#define USE_DISPERSION":"",$.iridescence?"#define USE_IRIDESCENCE":"",$.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",$.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",$.specularMap?"#define USE_SPECULARMAP":"",$.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",$.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",$.roughnessMap?"#define USE_ROUGHNESSMAP":"",$.metalnessMap?"#define USE_METALNESSMAP":"",$.alphaMap?"#define USE_ALPHAMAP":"",$.alphaTest?"#define USE_ALPHATEST":"",$.alphaHash?"#define USE_ALPHAHASH":"",$.sheen?"#define USE_SHEEN":"",$.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",$.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",$.transmission?"#define USE_TRANSMISSION":"",$.transmissionMap?"#define USE_TRANSMISSIONMAP":"",$.thicknessMap?"#define USE_THICKNESSMAP":"",$.vertexTangents&&$.flatShading===!1?"#define USE_TANGENT":"",$.vertexColors||$.instancingColor||$.batchingColor?"#define USE_COLOR":"",$.vertexAlphas?"#define USE_COLOR_ALPHA":"",$.vertexUv1s?"#define USE_UV1":"",$.vertexUv2s?"#define USE_UV2":"",$.vertexUv3s?"#define USE_UV3":"",$.pointsUvs?"#define USE_POINTS_UV":"",$.gradientMap?"#define USE_GRADIENTMAP":"",$.flatShading?"#define FLAT_SHADED":"",$.doubleSided?"#define DOUBLE_SIDED":"",$.flipSided?"#define FLIP_SIDED":"",$.shadowMapEnabled?"#define USE_SHADOWMAP":"",$.shadowMapEnabled?"#define "+U:"",$.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",$.numLightProbes>0?"#define USE_LIGHT_PROBES":"",$.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",$.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",$.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",$.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",$.toneMapping!==T9?"#define TONE_MAPPING":"",$.toneMapping!==T9?o0.tonemapping_pars_fragment:"",$.toneMapping!==T9?M5("toneMapping",$.toneMapping):"",$.dithering?"#define DITHERING":"",$.opaque?"#define OPAQUE":"",o0.colorspace_pars_fragment,R5("linearToOutputTexel",$.outputColorSpace),k5(),$.useDepthPacking?"#define DEPTH_PACKING "+$.depthPacking:"",`
`].filter(r6).join(`
`);if(X=iZ(X),X=fX(X,$),X=hX(X,$),H=iZ(H),H=fX(H,$),H=hX(H,$),X=xX(X),H=xX(H),$.isRawShaderMaterial!==!0)C=`#version 300 es
`,O=[F,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+O,q=["#define varying in",$.glslVersion===qZ?"":"layout(location = 0) out highp vec4 pc_fragColor;",$.glslVersion===qZ?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+q;let k=C+O+X,z=C+q+H,S=yX(W,W.VERTEX_SHADER,k),I=yX(W,W.FRAGMENT_SHADER,z);if(W.attachShader(R,S),W.attachShader(R,I),$.index0AttributeName!==void 0)W.bindAttribLocation(R,0,$.index0AttributeName);else if($.morphTargets===!0)W.bindAttribLocation(R,0,"position");W.linkProgram(R);function w(_){if(J.debug.checkShaderErrors){let f=W.getProgramInfoLog(R)||"",d=W.getShaderInfoLog(S)||"",h=W.getShaderInfoLog(I)||"",o=f.trim(),c=d.trim(),n=h.trim(),u=!0,G0=!0;if(W.getProgramParameter(R,W.LINK_STATUS)===!1)if(u=!1,typeof J.debug.onShaderError==="function")J.debug.onShaderError(W,R,S,I);else{let X0=bX(W,S,"vertex"),_0=bX(W,I,"fragment");console.error("THREE.WebGLProgram: Shader Error "+W.getError()+" - VALIDATE_STATUS "+W.getProgramParameter(R,W.VALIDATE_STATUS)+`

Material Name: `+_.name+`
Material Type: `+_.type+`

Program Info Log: `+o+`
`+X0+`
`+_0)}else if(o!=="")console.warn("THREE.WebGLProgram: Program Info Log:",o);else if(c===""||n==="")G0=!1;if(G0)_.diagnostics={runnable:u,programLog:o,vertexShader:{log:c,prefix:O},fragmentShader:{log:n,prefix:q}}}W.deleteShader(S),W.deleteShader(I),b=new t6(W,R),V=z5(W,R)}let b;this.getUniforms=function(){if(b===void 0)w(this);return b};let V;this.getAttributes=function(){if(V===void 0)w(this);return V};let L=$.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(L===!1)L=W.getProgramParameter(R,N5);return L},this.destroy=function(){Z.releaseStatesOfProgram(this),W.deleteProgram(R),this.program=void 0},this.type=$.shaderType,this.name=$.shaderName,this.id=q5++,this.cacheKey=Q,this.usedTimes=1,this.program=R,this.vertexShader=S,this.fragmentShader=I,this}var y5=0;class rX{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(J){let{vertexShader:Q,fragmentShader:$}=J,Z=this._getShaderStage(Q),W=this._getShaderStage($),Y=this._getShaderCacheForMaterial(J);if(Y.has(Z)===!1)Y.add(Z),Z.usedTimes++;if(Y.has(W)===!1)Y.add(W),W.usedTimes++;return this}remove(J){let Q=this.materialCache.get(J);for(let $ of Q)if($.usedTimes--,$.usedTimes===0)this.shaderCache.delete($.code);return this.materialCache.delete(J),this}getVertexShaderID(J){return this._getShaderStage(J.vertexShader).id}getFragmentShaderID(J){return this._getShaderStage(J.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(J){let Q=this.materialCache,$=Q.get(J);if($===void 0)$=new Set,Q.set(J,$);return $}_getShaderStage(J){let Q=this.shaderCache,$=Q.get(J);if($===void 0)$=new tX(J),Q.set(J,$);return $}}class tX{constructor(J){this.id=y5++,this.code=J,this.usedTimes=0}}function v5(J,Q,$,Z,W,Y,X){let H=new l6,U=new rX,K=new Set,G=[],E=W.logarithmicDepthBuffer,N=W.vertexTextures,F=W.precision,M={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function R(V){if(K.add(V),V===0)return"uv";return`uv${V}`}function O(V,L,_,f,d){let h=f.fog,o=d.geometry,c=V.isMeshStandardMaterial?f.environment:null,n=(V.isMeshStandardMaterial?$:Q).get(V.envMap||c),u=!!n&&n.mapping===b6?n.image.height:null,G0=M[V.type];if(V.precision!==null){if(F=W.getMaxPrecision(V.precision),F!==V.precision)console.warn("THREE.WebGLProgram.getParameters:",V.precision,"not supported, using",F,"instead.")}let X0=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,_0=X0!==void 0?X0.length:0,S0=0;if(o.morphAttributes.position!==void 0)S0=1;if(o.morphAttributes.normal!==void 0)S0=2;if(o.morphAttributes.color!==void 0)S0=3;let l0,u0,a,H0;if(G0){let Y8=k9[G0];l0=Y8.vertexShader,u0=Y8.fragmentShader}else l0=V.vertexShader,u0=V.fragmentShader,U.update(V),a=U.getVertexShaderID(V),H0=U.getFragmentShaderID(V);let U0=J.getRenderTarget(),F0=J.state.buffers.depth.getReversed(),r=d.isInstancedMesh===!0,J0=d.isBatchedMesh===!0,y0=!!V.map,A=!!V.matcap,j=!!n,y=!!V.aoMap,g=!!V.lightMap,p=!!V.bumpMap,Y0=!!V.normalMap,$0=!!V.displacementMap,e=!!V.emissiveMap,k0=!!V.metalnessMap,C0=!!V.roughnessMap,h0=V.anisotropy>0,P=V.clearcoat>0,D=V.dispersion>0,x=V.iridescence>0,Q0=V.sheen>0,Z0=V.transmission>0,t=h0&&!!V.anisotropyMap,z0=P&&!!V.clearcoatMap,O0=P&&!!V.clearcoatNormalMap,I0=P&&!!V.clearcoatRoughnessMap,p0=x&&!!V.iridescenceMap,q0=x&&!!V.iridescenceThicknessMap,V0=Q0&&!!V.sheenColorMap,v0=Q0&&!!V.sheenRoughnessMap,b0=!!V.specularMap,B0=!!V.specularColorMap,i0=!!V.specularIntensityMap,v=Z0&&!!V.transmissionMap,D0=Z0&&!!V.thicknessMap,R0=!!V.gradientMap,w0=!!V.alphaMap,E0=V.alphaTest>0,W0=!!V.alphaHash,A0=!!V.extensions,n0=T9;if(V.toneMapped){if(U0===null||U0.isXRRenderTarget===!0)n0=J.toneMapping}let H8={shaderID:G0,shaderType:V.type,shaderName:V.name,vertexShader:l0,fragmentShader:u0,defines:V.defines,customVertexShaderID:a,customFragmentShaderID:H0,isRawShaderMaterial:V.isRawShaderMaterial===!0,glslVersion:V.glslVersion,precision:F,batching:J0,batchingColor:J0&&d._colorsTexture!==null,instancing:r,instancingColor:r&&d.instanceColor!==null,instancingMorph:r&&d.morphTexture!==null,supportsVertexTextures:N,outputColorSpace:U0===null?J.outputColorSpace:U0.isXRRenderTarget===!0?U0.texture.colorSpace:h8,alphaToCoverage:!!V.alphaToCoverage,map:y0,matcap:A,envMap:j,envMapMode:j&&n.mapping,envMapCubeUVHeight:u,aoMap:y,lightMap:g,bumpMap:p,normalMap:Y0,displacementMap:N&&$0,emissiveMap:e,normalMapObjectSpace:Y0&&V.normalMapType===aY,normalMapTangentSpace:Y0&&V.normalMapType===iY,metalnessMap:k0,roughnessMap:C0,anisotropy:h0,anisotropyMap:t,clearcoat:P,clearcoatMap:z0,clearcoatNormalMap:O0,clearcoatRoughnessMap:I0,dispersion:D,iridescence:x,iridescenceMap:p0,iridescenceThicknessMap:q0,sheen:Q0,sheenColorMap:V0,sheenRoughnessMap:v0,specularMap:b0,specularColorMap:B0,specularIntensityMap:i0,transmission:Z0,transmissionMap:v,thicknessMap:D0,gradientMap:R0,opaque:V.transparent===!1&&V.blending===y6&&V.alphaToCoverage===!1,alphaMap:w0,alphaTest:E0,alphaHash:W0,combine:V.combine,mapUv:y0&&R(V.map.channel),aoMapUv:y&&R(V.aoMap.channel),lightMapUv:g&&R(V.lightMap.channel),bumpMapUv:p&&R(V.bumpMap.channel),normalMapUv:Y0&&R(V.normalMap.channel),displacementMapUv:$0&&R(V.displacementMap.channel),emissiveMapUv:e&&R(V.emissiveMap.channel),metalnessMapUv:k0&&R(V.metalnessMap.channel),roughnessMapUv:C0&&R(V.roughnessMap.channel),anisotropyMapUv:t&&R(V.anisotropyMap.channel),clearcoatMapUv:z0&&R(V.clearcoatMap.channel),clearcoatNormalMapUv:O0&&R(V.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:I0&&R(V.clearcoatRoughnessMap.channel),iridescenceMapUv:p0&&R(V.iridescenceMap.channel),iridescenceThicknessMapUv:q0&&R(V.iridescenceThicknessMap.channel),sheenColorMapUv:V0&&R(V.sheenColorMap.channel),sheenRoughnessMapUv:v0&&R(V.sheenRoughnessMap.channel),specularMapUv:b0&&R(V.specularMap.channel),specularColorMapUv:B0&&R(V.specularColorMap.channel),specularIntensityMapUv:i0&&R(V.specularIntensityMap.channel),transmissionMapUv:v&&R(V.transmissionMap.channel),thicknessMapUv:D0&&R(V.thicknessMap.channel),alphaMapUv:w0&&R(V.alphaMap.channel),vertexTangents:!!o.attributes.tangent&&(Y0||h0),vertexColors:V.vertexColors,vertexAlphas:V.vertexColors===!0&&!!o.attributes.color&&o.attributes.color.itemSize===4,pointsUvs:d.isPoints===!0&&!!o.attributes.uv&&(y0||w0),fog:!!h,useFog:V.fog===!0,fogExp2:!!h&&h.isFogExp2,flatShading:V.flatShading===!0&&V.wireframe===!1,sizeAttenuation:V.sizeAttenuation===!0,logarithmicDepthBuffer:E,reversedDepthBuffer:F0,skinning:d.isSkinnedMesh===!0,morphTargets:o.morphAttributes.position!==void 0,morphNormals:o.morphAttributes.normal!==void 0,morphColors:o.morphAttributes.color!==void 0,morphTargetsCount:_0,morphTextureStride:S0,numDirLights:L.directional.length,numPointLights:L.point.length,numSpotLights:L.spot.length,numSpotLightMaps:L.spotLightMap.length,numRectAreaLights:L.rectArea.length,numHemiLights:L.hemi.length,numDirLightShadows:L.directionalShadowMap.length,numPointLightShadows:L.pointShadowMap.length,numSpotLightShadows:L.spotShadowMap.length,numSpotLightShadowsWithMaps:L.numSpotLightShadowsWithMaps,numLightProbes:L.numLightProbes,numClippingPlanes:X.numPlanes,numClipIntersection:X.numIntersection,dithering:V.dithering,shadowMapEnabled:J.shadowMap.enabled&&_.length>0,shadowMapType:J.shadowMap.type,toneMapping:n0,decodeVideoTexture:y0&&V.map.isVideoTexture===!0&&e0.getTransfer(V.map.colorSpace)===N8,decodeVideoTextureEmissive:e&&V.emissiveMap.isVideoTexture===!0&&e0.getTransfer(V.emissiveMap.colorSpace)===N8,premultipliedAlpha:V.premultipliedAlpha,doubleSided:V.side===J9,flipSided:V.side===f8,useDepthPacking:V.depthPacking>=0,depthPacking:V.depthPacking||0,index0AttributeName:V.index0AttributeName,extensionClipCullDistance:A0&&V.extensions.clipCullDistance===!0&&Z.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(A0&&V.extensions.multiDraw===!0||J0)&&Z.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:Z.has("KHR_parallel_shader_compile"),customProgramCacheKey:V.customProgramCacheKey()};return H8.vertexUv1s=K.has(1),H8.vertexUv2s=K.has(2),H8.vertexUv3s=K.has(3),K.clear(),H8}function q(V){let L=[];if(V.shaderID)L.push(V.shaderID);else L.push(V.customVertexShaderID),L.push(V.customFragmentShaderID);if(V.defines!==void 0)for(let _ in V.defines)L.push(_),L.push(V.defines[_]);if(V.isRawShaderMaterial===!1)C(L,V),k(L,V),L.push(J.outputColorSpace);return L.push(V.customProgramCacheKey),L.join()}function C(V,L){V.push(L.precision),V.push(L.outputColorSpace),V.push(L.envMapMode),V.push(L.envMapCubeUVHeight),V.push(L.mapUv),V.push(L.alphaMapUv),V.push(L.lightMapUv),V.push(L.aoMapUv),V.push(L.bumpMapUv),V.push(L.normalMapUv),V.push(L.displacementMapUv),V.push(L.emissiveMapUv),V.push(L.metalnessMapUv),V.push(L.roughnessMapUv),V.push(L.anisotropyMapUv),V.push(L.clearcoatMapUv),V.push(L.clearcoatNormalMapUv),V.push(L.clearcoatRoughnessMapUv),V.push(L.iridescenceMapUv),V.push(L.iridescenceThicknessMapUv),V.push(L.sheenColorMapUv),V.push(L.sheenRoughnessMapUv),V.push(L.specularMapUv),V.push(L.specularColorMapUv),V.push(L.specularIntensityMapUv),V.push(L.transmissionMapUv),V.push(L.thicknessMapUv),V.push(L.combine),V.push(L.fogExp2),V.push(L.sizeAttenuation),V.push(L.morphTargetsCount),V.push(L.morphAttributeCount),V.push(L.numDirLights),V.push(L.numPointLights),V.push(L.numSpotLights),V.push(L.numSpotLightMaps),V.push(L.numHemiLights),V.push(L.numRectAreaLights),V.push(L.numDirLightShadows),V.push(L.numPointLightShadows),V.push(L.numSpotLightShadows),V.push(L.numSpotLightShadowsWithMaps),V.push(L.numLightProbes),V.push(L.shadowMapType),V.push(L.toneMapping),V.push(L.numClippingPlanes),V.push(L.numClipIntersection),V.push(L.depthPacking)}function k(V,L){if(H.disableAll(),L.supportsVertexTextures)H.enable(0);if(L.instancing)H.enable(1);if(L.instancingColor)H.enable(2);if(L.instancingMorph)H.enable(3);if(L.matcap)H.enable(4);if(L.envMap)H.enable(5);if(L.normalMapObjectSpace)H.enable(6);if(L.normalMapTangentSpace)H.enable(7);if(L.clearcoat)H.enable(8);if(L.iridescence)H.enable(9);if(L.alphaTest)H.enable(10);if(L.vertexColors)H.enable(11);if(L.vertexAlphas)H.enable(12);if(L.vertexUv1s)H.enable(13);if(L.vertexUv2s)H.enable(14);if(L.vertexUv3s)H.enable(15);if(L.vertexTangents)H.enable(16);if(L.anisotropy)H.enable(17);if(L.alphaHash)H.enable(18);if(L.batching)H.enable(19);if(L.dispersion)H.enable(20);if(L.batchingColor)H.enable(21);if(L.gradientMap)H.enable(22);if(V.push(H.mask),H.disableAll(),L.fog)H.enable(0);if(L.useFog)H.enable(1);if(L.flatShading)H.enable(2);if(L.logarithmicDepthBuffer)H.enable(3);if(L.reversedDepthBuffer)H.enable(4);if(L.skinning)H.enable(5);if(L.morphTargets)H.enable(6);if(L.morphNormals)H.enable(7);if(L.morphColors)H.enable(8);if(L.premultipliedAlpha)H.enable(9);if(L.shadowMapEnabled)H.enable(10);if(L.doubleSided)H.enable(11);if(L.flipSided)H.enable(12);if(L.useDepthPacking)H.enable(13);if(L.dithering)H.enable(14);if(L.transmission)H.enable(15);if(L.sheen)H.enable(16);if(L.opaque)H.enable(17);if(L.pointsUvs)H.enable(18);if(L.decodeVideoTexture)H.enable(19);if(L.decodeVideoTextureEmissive)H.enable(20);if(L.alphaToCoverage)H.enable(21);V.push(H.mask)}function z(V){let L=M[V.type],_;if(L){let f=k9[L];_=HX.clone(f.uniforms)}else _=V.uniforms;return _}function S(V,L){let _;for(let f=0,d=G.length;f<d;f++){let h=G[f];if(h.cacheKey===L){_=h,++_.usedTimes;break}}if(_===void 0)_=new j5(J,L,V,Y),G.push(_);return _}function I(V){if(--V.usedTimes===0){let L=G.indexOf(V);G[L]=G[G.length-1],G.pop(),V.destroy()}}function w(V){U.remove(V)}function b(){U.dispose()}return{getParameters:O,getProgramCacheKey:q,getUniforms:z,acquireProgram:S,releaseProgram:I,releaseShaderCache:w,programs:G,dispose:b}}function b5(){let J=new WeakMap;function Q(X){return J.has(X)}function $(X){let H=J.get(X);if(H===void 0)H={},J.set(X,H);return H}function Z(X){J.delete(X)}function W(X,H,U){J.get(X)[H]=U}function Y(){J=new WeakMap}return{has:Q,get:$,remove:Z,update:W,dispose:Y}}function f5(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.material.id!==Q.material.id)return J.material.id-Q.material.id;else if(J.z!==Q.z)return J.z-Q.z;else return J.id-Q.id}function pX(J,Q){if(J.groupOrder!==Q.groupOrder)return J.groupOrder-Q.groupOrder;else if(J.renderOrder!==Q.renderOrder)return J.renderOrder-Q.renderOrder;else if(J.z!==Q.z)return Q.z-J.z;else return J.id-Q.id}function lX(){let J=[],Q=0,$=[],Z=[],W=[];function Y(){Q=0,$.length=0,Z.length=0,W.length=0}function X(E,N,F,M,R,O){let q=J[Q];if(q===void 0)q={id:E.id,object:E,geometry:N,material:F,groupOrder:M,renderOrder:E.renderOrder,z:R,group:O},J[Q]=q;else q.id=E.id,q.object=E,q.geometry=N,q.material=F,q.groupOrder=M,q.renderOrder=E.renderOrder,q.z=R,q.group=O;return Q++,q}function H(E,N,F,M,R,O){let q=X(E,N,F,M,R,O);if(F.transmission>0)Z.push(q);else if(F.transparent===!0)W.push(q);else $.push(q)}function U(E,N,F,M,R,O){let q=X(E,N,F,M,R,O);if(F.transmission>0)Z.unshift(q);else if(F.transparent===!0)W.unshift(q);else $.unshift(q)}function K(E,N){if($.length>1)$.sort(E||f5);if(Z.length>1)Z.sort(N||pX);if(W.length>1)W.sort(N||pX)}function G(){for(let E=Q,N=J.length;E<N;E++){let F=J[E];if(F.id===null)break;F.id=null,F.object=null,F.geometry=null,F.material=null,F.group=null}}return{opaque:$,transmissive:Z,transparent:W,init:Y,push:H,unshift:U,finish:G,sort:K}}function h5(){let J=new WeakMap;function Q(Z,W){let Y=J.get(Z),X;if(Y===void 0)X=new lX,J.set(Z,[X]);else if(W>=Y.length)X=new lX,Y.push(X);else X=Y[W];return X}function $(){J=new WeakMap}return{get:Q,dispose:$}}function x5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"DirectionalLight":$={direction:new T,color:new d0};break;case"SpotLight":$={position:new T,direction:new T,color:new d0,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":$={position:new T,color:new d0,distance:0,decay:0};break;case"HemisphereLight":$={direction:new T,skyColor:new d0,groundColor:new d0};break;case"RectAreaLight":$={color:new d0,position:new T,halfWidth:new T,halfHeight:new T};break}return J[Q.id]=$,$}}}function g5(){let J={};return{get:function(Q){if(J[Q.id]!==void 0)return J[Q.id];let $;switch(Q.type){case"DirectionalLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K0};break;case"SpotLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K0};break;case"PointLight":$={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new K0,shadowCameraNear:1,shadowCameraFar:1000};break}return J[Q.id]=$,$}}}var p5=0;function l5(J,Q){return(Q.castShadow?2:0)-(J.castShadow?2:0)+(Q.map?1:0)-(J.map?1:0)}function m5(J){let Q=new x5,$=g5(),Z={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let K=0;K<9;K++)Z.probe.push(new T);let W=new T,Y=new g0,X=new g0;function H(K){let G=0,E=0,N=0;for(let V=0;V<9;V++)Z.probe[V].set(0,0,0);let F=0,M=0,R=0,O=0,q=0,C=0,k=0,z=0,S=0,I=0,w=0;K.sort(l5);for(let V=0,L=K.length;V<L;V++){let _=K[V],f=_.color,d=_.intensity,h=_.distance,o=_.shadow&&_.shadow.map?_.shadow.map.texture:null;if(_.isAmbientLight)G+=f.r*d,E+=f.g*d,N+=f.b*d;else if(_.isLightProbe){for(let c=0;c<9;c++)Z.probe[c].addScaledVector(_.sh.coefficients[c],d);w++}else if(_.isDirectionalLight){let c=Q.get(_);if(c.color.copy(_.color).multiplyScalar(_.intensity),_.castShadow){let n=_.shadow,u=$.get(_);u.shadowIntensity=n.intensity,u.shadowBias=n.bias,u.shadowNormalBias=n.normalBias,u.shadowRadius=n.radius,u.shadowMapSize=n.mapSize,Z.directionalShadow[F]=u,Z.directionalShadowMap[F]=o,Z.directionalShadowMatrix[F]=_.shadow.matrix,C++}Z.directional[F]=c,F++}else if(_.isSpotLight){let c=Q.get(_);c.position.setFromMatrixPosition(_.matrixWorld),c.color.copy(f).multiplyScalar(d),c.distance=h,c.coneCos=Math.cos(_.angle),c.penumbraCos=Math.cos(_.angle*(1-_.penumbra)),c.decay=_.decay,Z.spot[R]=c;let n=_.shadow;if(_.map){if(Z.spotLightMap[S]=_.map,S++,n.updateMatrices(_),_.castShadow)I++}if(Z.spotLightMatrix[R]=n.matrix,_.castShadow){let u=$.get(_);u.shadowIntensity=n.intensity,u.shadowBias=n.bias,u.shadowNormalBias=n.normalBias,u.shadowRadius=n.radius,u.shadowMapSize=n.mapSize,Z.spotShadow[R]=u,Z.spotShadowMap[R]=o,z++}R++}else if(_.isRectAreaLight){let c=Q.get(_);c.color.copy(f).multiplyScalar(d),c.halfWidth.set(_.width*0.5,0,0),c.halfHeight.set(0,_.height*0.5,0),Z.rectArea[O]=c,O++}else if(_.isPointLight){let c=Q.get(_);if(c.color.copy(_.color).multiplyScalar(_.intensity),c.distance=_.distance,c.decay=_.decay,_.castShadow){let n=_.shadow,u=$.get(_);u.shadowIntensity=n.intensity,u.shadowBias=n.bias,u.shadowNormalBias=n.normalBias,u.shadowRadius=n.radius,u.shadowMapSize=n.mapSize,u.shadowCameraNear=n.camera.near,u.shadowCameraFar=n.camera.far,Z.pointShadow[M]=u,Z.pointShadowMap[M]=o,Z.pointShadowMatrix[M]=_.shadow.matrix,k++}Z.point[M]=c,M++}else if(_.isHemisphereLight){let c=Q.get(_);c.skyColor.copy(_.color).multiplyScalar(d),c.groundColor.copy(_.groundColor).multiplyScalar(d),Z.hemi[q]=c,q++}}if(O>0)if(J.has("OES_texture_float_linear")===!0)Z.rectAreaLTC1=M0.LTC_FLOAT_1,Z.rectAreaLTC2=M0.LTC_FLOAT_2;else Z.rectAreaLTC1=M0.LTC_HALF_1,Z.rectAreaLTC2=M0.LTC_HALF_2;Z.ambient[0]=G,Z.ambient[1]=E,Z.ambient[2]=N;let b=Z.hash;if(b.directionalLength!==F||b.pointLength!==M||b.spotLength!==R||b.rectAreaLength!==O||b.hemiLength!==q||b.numDirectionalShadows!==C||b.numPointShadows!==k||b.numSpotShadows!==z||b.numSpotMaps!==S||b.numLightProbes!==w)Z.directional.length=F,Z.spot.length=R,Z.rectArea.length=O,Z.point.length=M,Z.hemi.length=q,Z.directionalShadow.length=C,Z.directionalShadowMap.length=C,Z.pointShadow.length=k,Z.pointShadowMap.length=k,Z.spotShadow.length=z,Z.spotShadowMap.length=z,Z.directionalShadowMatrix.length=C,Z.pointShadowMatrix.length=k,Z.spotLightMatrix.length=z+S-I,Z.spotLightMap.length=S,Z.numSpotLightShadowsWithMaps=I,Z.numLightProbes=w,b.directionalLength=F,b.pointLength=M,b.spotLength=R,b.rectAreaLength=O,b.hemiLength=q,b.numDirectionalShadows=C,b.numPointShadows=k,b.numSpotShadows=z,b.numSpotMaps=S,b.numLightProbes=w,Z.version=p5++}function U(K,G){let E=0,N=0,F=0,M=0,R=0,O=G.matrixWorldInverse;for(let q=0,C=K.length;q<C;q++){let k=K[q];if(k.isDirectionalLight){let z=Z.directional[E];z.direction.setFromMatrixPosition(k.matrixWorld),W.setFromMatrixPosition(k.target.matrixWorld),z.direction.sub(W),z.direction.transformDirection(O),E++}else if(k.isSpotLight){let z=Z.spot[F];z.position.setFromMatrixPosition(k.matrixWorld),z.position.applyMatrix4(O),z.direction.setFromMatrixPosition(k.matrixWorld),W.setFromMatrixPosition(k.target.matrixWorld),z.direction.sub(W),z.direction.transformDirection(O),F++}else if(k.isRectAreaLight){let z=Z.rectArea[M];z.position.setFromMatrixPosition(k.matrixWorld),z.position.applyMatrix4(O),X.identity(),Y.copy(k.matrixWorld),Y.premultiply(O),X.extractRotation(Y),z.halfWidth.set(k.width*0.5,0,0),z.halfHeight.set(0,k.height*0.5,0),z.halfWidth.applyMatrix4(X),z.halfHeight.applyMatrix4(X),M++}else if(k.isPointLight){let z=Z.point[N];z.position.setFromMatrixPosition(k.matrixWorld),z.position.applyMatrix4(O),N++}else if(k.isHemisphereLight){let z=Z.hemi[R];z.direction.setFromMatrixPosition(k.matrixWorld),z.direction.transformDirection(O),R++}}}return{setup:H,setupView:U,state:Z}}function mX(J){let Q=new m5(J),$=[],Z=[];function W(G){K.camera=G,$.length=0,Z.length=0}function Y(G){$.push(G)}function X(G){Z.push(G)}function H(){Q.setup($)}function U(G){Q.setupView($,G)}let K={lightsArray:$,shadowsArray:Z,camera:null,lights:Q,transmissionRenderTarget:{}};return{init:W,state:K,setupLights:H,setupLightsView:U,pushLight:Y,pushShadow:X}}function d5(J){let Q=new WeakMap;function $(W,Y=0){let X=Q.get(W),H;if(X===void 0)H=new mX(J),Q.set(W,[H]);else if(Y>=X.length)H=new mX(J),X.push(H);else H=X[Y];return H}function Z(){Q=new WeakMap}return{get:$,dispose:Z}}var u5=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,c5=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function n5(J,Q,$){let Z=new n6,W=new K0,Y=new K0,X=new $8,H=new SZ({depthPacking:oY}),U=new jZ,K={},G=$.maxTextureSize,E={[u9]:f8,[f8]:u9,[J9]:J9},N=new M9({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new K0},radius:{value:4}},vertexShader:u5,fragmentShader:c5}),F=N.clone();F.defines.HORIZONTAL_PASS=1;let M=new w8;M.setAttribute("position",new V8(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let R=new j0(M,N),O=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_$;let q=this.type;this.render=function(I,w,b){if(O.enabled===!1)return;if(O.autoUpdate===!1&&O.needsUpdate===!1)return;if(I.length===0)return;let V=J.getRenderTarget(),L=J.getActiveCubeFace(),_=J.getActiveMipmapLevel(),f=J.state;if(f.setBlending(c9),f.buffers.depth.getReversed()===!0)f.buffers.color.setClear(0,0,0,0);else f.buffers.color.setClear(1,1,1,1);f.buffers.depth.setTest(!0),f.setScissorTest(!1);let d=q!==F9&&this.type===F9,h=q===F9&&this.type!==F9;for(let o=0,c=I.length;o<c;o++){let n=I[o],u=n.shadow;if(u===void 0){console.warn("THREE.WebGLShadowMap:",n,"has no shadow.");continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;W.copy(u.mapSize);let G0=u.getFrameExtents();if(W.multiply(G0),Y.copy(u.mapSize),W.x>G||W.y>G){if(W.x>G)Y.x=Math.floor(G/G0.x),W.x=Y.x*G0.x,u.mapSize.x=Y.x;if(W.y>G)Y.y=Math.floor(G/G0.y),W.y=Y.y*G0.y,u.mapSize.y=Y.y}if(u.map===null||d===!0||h===!0){let _0=this.type!==F9?{minFilter:A9,magFilter:A9}:{};if(u.map!==null)u.map.dispose();u.map=new j9(W.x,W.y,_0),u.map.texture.name=n.name+".shadowMap",u.camera.updateProjectionMatrix()}J.setRenderTarget(u.map),J.clear();let X0=u.getViewportCount();for(let _0=0;_0<X0;_0++){let S0=u.getViewport(_0);X.set(Y.x*S0.x,Y.y*S0.y,Y.x*S0.z,Y.y*S0.w),f.viewport(X),u.updateMatrices(n,_0),Z=u.getFrustum(),z(w,b,u.camera,n,this.type)}if(u.isPointLightShadow!==!0&&this.type===F9)C(u,b);u.needsUpdate=!1}q=this.type,O.needsUpdate=!1,J.setRenderTarget(V,L,_)};function C(I,w){let b=Q.update(R);if(N.defines.VSM_SAMPLES!==I.blurSamples)N.defines.VSM_SAMPLES=I.blurSamples,F.defines.VSM_SAMPLES=I.blurSamples,N.needsUpdate=!0,F.needsUpdate=!0;if(I.mapPass===null)I.mapPass=new j9(W.x,W.y);N.uniforms.shadow_pass.value=I.map.texture,N.uniforms.resolution.value=I.mapSize,N.uniforms.radius.value=I.radius,J.setRenderTarget(I.mapPass),J.clear(),J.renderBufferDirect(w,null,b,N,R,null),F.uniforms.shadow_pass.value=I.mapPass.texture,F.uniforms.resolution.value=I.mapSize,F.uniforms.radius.value=I.radius,J.setRenderTarget(I.map),J.clear(),J.renderBufferDirect(w,null,b,F,R,null)}function k(I,w,b,V){let L=null,_=b.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(_!==void 0)L=_;else if(L=b.isPointLight===!0?U:H,J.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0||w.alphaToCoverage===!0){let f=L.uuid,d=w.uuid,h=K[f];if(h===void 0)h={},K[f]=h;let o=h[d];if(o===void 0)o=L.clone(),h[d]=o,w.addEventListener("dispose",S);L=o}if(L.visible=w.visible,L.wireframe=w.wireframe,V===F9)L.side=w.shadowSide!==null?w.shadowSide:w.side;else L.side=w.shadowSide!==null?w.shadowSide:E[w.side];if(L.alphaMap=w.alphaMap,L.alphaTest=w.alphaToCoverage===!0?0.5:w.alphaTest,L.map=w.map,L.clipShadows=w.clipShadows,L.clippingPlanes=w.clippingPlanes,L.clipIntersection=w.clipIntersection,L.displacementMap=w.displacementMap,L.displacementScale=w.displacementScale,L.displacementBias=w.displacementBias,L.wireframeLinewidth=w.wireframeLinewidth,L.linewidth=w.linewidth,b.isPointLight===!0&&L.isMeshDistanceMaterial===!0){let f=J.properties.get(L);f.light=b}return L}function z(I,w,b,V,L){if(I.visible===!1)return;if(I.layers.test(w.layers)&&(I.isMesh||I.isLine||I.isPoints)){if((I.castShadow||I.receiveShadow&&L===F9)&&(!I.frustumCulled||Z.intersectsObject(I))){I.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,I.matrixWorld);let d=Q.update(I),h=I.material;if(Array.isArray(h)){let o=d.groups;for(let c=0,n=o.length;c<n;c++){let u=o[c],G0=h[u.materialIndex];if(G0&&G0.visible){let X0=k(I,G0,V,L);I.onBeforeShadow(J,I,w,b,d,X0,u),J.renderBufferDirect(b,null,d,X0,I,u),I.onAfterShadow(J,I,w,b,d,X0,u)}}}else if(h.visible){let o=k(I,h,V,L);I.onBeforeShadow(J,I,w,b,d,o,null),J.renderBufferDirect(b,null,d,o,I,null),I.onAfterShadow(J,I,w,b,d,o,null)}}}let f=I.children;for(let d=0,h=f.length;d<h;d++)z(f[d],w,b,V,L)}function S(I){I.target.removeEventListener("dispose",S);for(let b in K){let V=K[b],L=I.target.uuid;if(L in V)V[L].dispose(),delete V[L]}}}var s5={[m7]:d7,[u7]:s7,[c7]:o7,[v6]:n7,[d7]:m7,[s7]:u7,[o7]:c7,[n7]:v6};function o5(J,Q){function $(){let v=!1,D0=new $8,R0=null,w0=new $8(0,0,0,0);return{setMask:function(E0){if(R0!==E0&&!v)J.colorMask(E0,E0,E0,E0),R0=E0},setLocked:function(E0){v=E0},setClear:function(E0,W0,A0,n0,H8){if(H8===!0)E0*=n0,W0*=n0,A0*=n0;if(D0.set(E0,W0,A0,n0),w0.equals(D0)===!1)J.clearColor(E0,W0,A0,n0),w0.copy(D0)},reset:function(){v=!1,R0=null,w0.set(-1,0,0,0)}}}function Z(){let v=!1,D0=!1,R0=null,w0=null,E0=null;return{setReversed:function(W0){if(D0!==W0){let A0=Q.get("EXT_clip_control");if(W0)A0.clipControlEXT(A0.LOWER_LEFT_EXT,A0.ZERO_TO_ONE_EXT);else A0.clipControlEXT(A0.LOWER_LEFT_EXT,A0.NEGATIVE_ONE_TO_ONE_EXT);D0=W0;let n0=E0;E0=null,this.setClear(n0)}},getReversed:function(){return D0},setTest:function(W0){if(W0)U0(J.DEPTH_TEST);else F0(J.DEPTH_TEST)},setMask:function(W0){if(R0!==W0&&!v)J.depthMask(W0),R0=W0},setFunc:function(W0){if(D0)W0=s5[W0];if(w0!==W0){switch(W0){case m7:J.depthFunc(J.NEVER);break;case d7:J.depthFunc(J.ALWAYS);break;case u7:J.depthFunc(J.LESS);break;case v6:J.depthFunc(J.LEQUAL);break;case c7:J.depthFunc(J.EQUAL);break;case n7:J.depthFunc(J.GEQUAL);break;case s7:J.depthFunc(J.GREATER);break;case o7:J.depthFunc(J.NOTEQUAL);break;default:J.depthFunc(J.LEQUAL)}w0=W0}},setLocked:function(W0){v=W0},setClear:function(W0){if(E0!==W0){if(D0)W0=1-W0;J.clearDepth(W0),E0=W0}},reset:function(){v=!1,R0=null,w0=null,E0=null,D0=!1}}}function W(){let v=!1,D0=null,R0=null,w0=null,E0=null,W0=null,A0=null,n0=null,H8=null;return{setTest:function(Y8){if(!v)if(Y8)U0(J.STENCIL_TEST);else F0(J.STENCIL_TEST)},setMask:function(Y8){if(D0!==Y8&&!v)J.stencilMask(Y8),D0=Y8},setFunc:function(Y8,E9,N9){if(R0!==Y8||w0!==E9||E0!==N9)J.stencilFunc(Y8,E9,N9),R0=Y8,w0=E9,E0=N9},setOp:function(Y8,E9,N9){if(W0!==Y8||A0!==E9||n0!==N9)J.stencilOp(Y8,E9,N9),W0=Y8,A0=E9,n0=N9},setLocked:function(Y8){v=Y8},setClear:function(Y8){if(H8!==Y8)J.clearStencil(Y8),H8=Y8},reset:function(){v=!1,D0=null,R0=null,w0=null,E0=null,W0=null,A0=null,n0=null,H8=null}}}let Y=new $,X=new Z,H=new W,U=new WeakMap,K=new WeakMap,G={},E={},N=new WeakMap,F=[],M=null,R=!1,O=null,q=null,C=null,k=null,z=null,S=null,I=null,w=new d0(0,0,0),b=0,V=!1,L=null,_=null,f=null,d=null,h=null,o=J.getParameter(J.MAX_COMBINED_TEXTURE_IMAGE_UNITS),c=!1,n=0,u=J.getParameter(J.VERSION);if(u.indexOf("WebGL")!==-1)n=parseFloat(/^WebGL (\d)/.exec(u)[1]),c=n>=1;else if(u.indexOf("OpenGL ES")!==-1)n=parseFloat(/^OpenGL ES (\d)/.exec(u)[1]),c=n>=2;let G0=null,X0={},_0=J.getParameter(J.SCISSOR_BOX),S0=J.getParameter(J.VIEWPORT),l0=new $8().fromArray(_0),u0=new $8().fromArray(S0);function a(v,D0,R0,w0){let E0=new Uint8Array(4),W0=J.createTexture();J.bindTexture(v,W0),J.texParameteri(v,J.TEXTURE_MIN_FILTER,J.NEAREST),J.texParameteri(v,J.TEXTURE_MAG_FILTER,J.NEAREST);for(let A0=0;A0<R0;A0++)if(v===J.TEXTURE_3D||v===J.TEXTURE_2D_ARRAY)J.texImage3D(D0,0,J.RGBA,1,1,w0,0,J.RGBA,J.UNSIGNED_BYTE,E0);else J.texImage2D(D0+A0,0,J.RGBA,1,1,0,J.RGBA,J.UNSIGNED_BYTE,E0);return W0}let H0={};H0[J.TEXTURE_2D]=a(J.TEXTURE_2D,J.TEXTURE_2D,1),H0[J.TEXTURE_CUBE_MAP]=a(J.TEXTURE_CUBE_MAP,J.TEXTURE_CUBE_MAP_POSITIVE_X,6),H0[J.TEXTURE_2D_ARRAY]=a(J.TEXTURE_2D_ARRAY,J.TEXTURE_2D_ARRAY,1,1),H0[J.TEXTURE_3D]=a(J.TEXTURE_3D,J.TEXTURE_3D,1,1),Y.setClear(0,0,0,1),X.setClear(1),H.setClear(0),U0(J.DEPTH_TEST),X.setFunc(v6),p(!1),Y0(C$),U0(J.CULL_FACE),y(c9);function U0(v){if(G[v]!==!0)J.enable(v),G[v]=!0}function F0(v){if(G[v]!==!1)J.disable(v),G[v]=!1}function r(v,D0){if(E[v]!==D0){if(J.bindFramebuffer(v,D0),E[v]=D0,v===J.DRAW_FRAMEBUFFER)E[J.FRAMEBUFFER]=D0;if(v===J.FRAMEBUFFER)E[J.DRAW_FRAMEBUFFER]=D0;return!0}return!1}function J0(v,D0){let R0=F,w0=!1;if(v){if(R0=N.get(D0),R0===void 0)R0=[],N.set(D0,R0);let E0=v.textures;if(R0.length!==E0.length||R0[0]!==J.COLOR_ATTACHMENT0){for(let W0=0,A0=E0.length;W0<A0;W0++)R0[W0]=J.COLOR_ATTACHMENT0+W0;R0.length=E0.length,w0=!0}}else if(R0[0]!==J.BACK)R0[0]=J.BACK,w0=!0;if(w0)J.drawBuffers(R0)}function y0(v){if(M!==v)return J.useProgram(v),M=v,!0;return!1}let A={[nJ]:J.FUNC_ADD,[EY]:J.FUNC_SUBTRACT,[NY]:J.FUNC_REVERSE_SUBTRACT};A[qY]=J.MIN,A[OY]=J.MAX;let j={[FY]:J.ZERO,[RY]:J.ONE,[MY]:J.SRC_COLOR,[DY]:J.SRC_ALPHA,[_Y]:J.SRC_ALPHA_SATURATE,[BY]:J.DST_COLOR,[zY]:J.DST_ALPHA,[kY]:J.ONE_MINUS_SRC_COLOR,[LY]:J.ONE_MINUS_SRC_ALPHA,[CY]:J.ONE_MINUS_DST_COLOR,[VY]:J.ONE_MINUS_DST_ALPHA,[IY]:J.CONSTANT_COLOR,[PY]:J.ONE_MINUS_CONSTANT_COLOR,[wY]:J.CONSTANT_ALPHA,[TY]:J.ONE_MINUS_CONSTANT_ALPHA};function y(v,D0,R0,w0,E0,W0,A0,n0,H8,Y8){if(v===c9){if(R===!0)F0(J.BLEND),R=!1;return}if(R===!1)U0(J.BLEND),R=!0;if(v!==GY){if(v!==O||Y8!==V){if(q!==nJ||z!==nJ)J.blendEquation(J.FUNC_ADD),q=nJ,z=nJ;if(Y8)switch(v){case y6:J.blendFuncSeparate(J.ONE,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case I$:J.blendFunc(J.ONE,J.ONE);break;case P$:J.blendFuncSeparate(J.ZERO,J.ONE_MINUS_SRC_COLOR,J.ZERO,J.ONE);break;case w$:J.blendFuncSeparate(J.DST_COLOR,J.ONE_MINUS_SRC_ALPHA,J.ZERO,J.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}else switch(v){case y6:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE_MINUS_SRC_ALPHA,J.ONE,J.ONE_MINUS_SRC_ALPHA);break;case I$:J.blendFuncSeparate(J.SRC_ALPHA,J.ONE,J.ONE,J.ONE);break;case P$:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case w$:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",v);break}C=null,k=null,S=null,I=null,w.set(0,0,0),b=0,O=v,V=Y8}return}if(E0=E0||D0,W0=W0||R0,A0=A0||w0,D0!==q||E0!==z)J.blendEquationSeparate(A[D0],A[E0]),q=D0,z=E0;if(R0!==C||w0!==k||W0!==S||A0!==I)J.blendFuncSeparate(j[R0],j[w0],j[W0],j[A0]),C=R0,k=w0,S=W0,I=A0;if(n0.equals(w)===!1||H8!==b)J.blendColor(n0.r,n0.g,n0.b,H8),w.copy(n0),b=H8;O=v,V=!1}function g(v,D0){v.side===J9?F0(J.CULL_FACE):U0(J.CULL_FACE);let R0=v.side===f8;if(D0)R0=!R0;p(R0),v.blending===y6&&v.transparent===!1?y(c9):y(v.blending,v.blendEquation,v.blendSrc,v.blendDst,v.blendEquationAlpha,v.blendSrcAlpha,v.blendDstAlpha,v.blendColor,v.blendAlpha,v.premultipliedAlpha),X.setFunc(v.depthFunc),X.setTest(v.depthTest),X.setMask(v.depthWrite),Y.setMask(v.colorWrite);let w0=v.stencilWrite;if(H.setTest(w0),w0)H.setMask(v.stencilWriteMask),H.setFunc(v.stencilFunc,v.stencilRef,v.stencilFuncMask),H.setOp(v.stencilFail,v.stencilZFail,v.stencilZPass);e(v.polygonOffset,v.polygonOffsetFactor,v.polygonOffsetUnits),v.alphaToCoverage===!0?U0(J.SAMPLE_ALPHA_TO_COVERAGE):F0(J.SAMPLE_ALPHA_TO_COVERAGE)}function p(v){if(L!==v){if(v)J.frontFace(J.CW);else J.frontFace(J.CCW);L=v}}function Y0(v){if(v!==HY){if(U0(J.CULL_FACE),v!==_)if(v===C$)J.cullFace(J.BACK);else if(v===UY)J.cullFace(J.FRONT);else J.cullFace(J.FRONT_AND_BACK)}else F0(J.CULL_FACE);_=v}function $0(v){if(v!==f){if(c)J.lineWidth(v);f=v}}function e(v,D0,R0){if(v){if(U0(J.POLYGON_OFFSET_FILL),d!==D0||h!==R0)J.polygonOffset(D0,R0),d=D0,h=R0}else F0(J.POLYGON_OFFSET_FILL)}function k0(v){if(v)U0(J.SCISSOR_TEST);else F0(J.SCISSOR_TEST)}function C0(v){if(v===void 0)v=J.TEXTURE0+o-1;if(G0!==v)J.activeTexture(v),G0=v}function h0(v,D0,R0){if(R0===void 0)if(G0===null)R0=J.TEXTURE0+o-1;else R0=G0;let w0=X0[R0];if(w0===void 0)w0={type:void 0,texture:void 0},X0[R0]=w0;if(w0.type!==v||w0.texture!==D0){if(G0!==R0)J.activeTexture(R0),G0=R0;J.bindTexture(v,D0||H0[v]),w0.type=v,w0.texture=D0}}function P(){let v=X0[G0];if(v!==void 0&&v.type!==void 0)J.bindTexture(v.type,null),v.type=void 0,v.texture=void 0}function D(){try{J.compressedTexImage2D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function x(){try{J.compressedTexImage3D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Q0(){try{J.texSubImage2D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function Z0(){try{J.texSubImage3D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function t(){try{J.compressedTexSubImage2D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function z0(){try{J.compressedTexSubImage3D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function O0(){try{J.texStorage2D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function I0(){try{J.texStorage3D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function p0(){try{J.texImage2D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function q0(){try{J.texImage3D(...arguments)}catch(v){console.error("THREE.WebGLState:",v)}}function V0(v){if(l0.equals(v)===!1)J.scissor(v.x,v.y,v.z,v.w),l0.copy(v)}function v0(v){if(u0.equals(v)===!1)J.viewport(v.x,v.y,v.z,v.w),u0.copy(v)}function b0(v,D0){let R0=K.get(D0);if(R0===void 0)R0=new WeakMap,K.set(D0,R0);let w0=R0.get(v);if(w0===void 0)w0=J.getUniformBlockIndex(D0,v.name),R0.set(v,w0)}function B0(v,D0){let w0=K.get(D0).get(v);if(U.get(D0)!==w0)J.uniformBlockBinding(D0,w0,v.__bindingPointIndex),U.set(D0,w0)}function i0(){J.disable(J.BLEND),J.disable(J.CULL_FACE),J.disable(J.DEPTH_TEST),J.disable(J.POLYGON_OFFSET_FILL),J.disable(J.SCISSOR_TEST),J.disable(J.STENCIL_TEST),J.disable(J.SAMPLE_ALPHA_TO_COVERAGE),J.blendEquation(J.FUNC_ADD),J.blendFunc(J.ONE,J.ZERO),J.blendFuncSeparate(J.ONE,J.ZERO,J.ONE,J.ZERO),J.blendColor(0,0,0,0),J.colorMask(!0,!0,!0,!0),J.clearColor(0,0,0,0),J.depthMask(!0),J.depthFunc(J.LESS),X.setReversed(!1),J.clearDepth(1),J.stencilMask(4294967295),J.stencilFunc(J.ALWAYS,0,4294967295),J.stencilOp(J.KEEP,J.KEEP,J.KEEP),J.clearStencil(0),J.cullFace(J.BACK),J.frontFace(J.CCW),J.polygonOffset(0,0),J.activeTexture(J.TEXTURE0),J.bindFramebuffer(J.FRAMEBUFFER,null),J.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),J.bindFramebuffer(J.READ_FRAMEBUFFER,null),J.useProgram(null),J.lineWidth(1),J.scissor(0,0,J.canvas.width,J.canvas.height),J.viewport(0,0,J.canvas.width,J.canvas.height),G={},G0=null,X0={},E={},N=new WeakMap,F=[],M=null,R=!1,O=null,q=null,C=null,k=null,z=null,S=null,I=null,w=new d0(0,0,0),b=0,V=!1,L=null,_=null,f=null,d=null,h=null,l0.set(0,0,J.canvas.width,J.canvas.height),u0.set(0,0,J.canvas.width,J.canvas.height),Y.reset(),X.reset(),H.reset()}return{buffers:{color:Y,depth:X,stencil:H},enable:U0,disable:F0,bindFramebuffer:r,drawBuffers:J0,useProgram:y0,setBlending:y,setMaterial:g,setFlipSided:p,setCullFace:Y0,setLineWidth:$0,setPolygonOffset:e,setScissorTest:k0,activeTexture:C0,bindTexture:h0,unbindTexture:P,compressedTexImage2D:D,compressedTexImage3D:x,texImage2D:p0,texImage3D:q0,updateUBOMapping:b0,uniformBlockBinding:B0,texStorage2D:O0,texStorage3D:I0,texSubImage2D:Q0,texSubImage3D:Z0,compressedTexSubImage2D:t,compressedTexSubImage3D:z0,scissor:V0,viewport:v0,reset:i0}}function i5(J,Q,$,Z,W,Y,X){let H=Q.has("WEBGL_multisampled_render_to_texture")?Q.get("WEBGL_multisampled_render_to_texture"):null,U=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),K=new K0,G=new WeakMap,E,N=new WeakMap,F=!1;try{F=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(P){}function M(P,D){return F?new OffscreenCanvas(P,D):dJ("canvas")}function R(P,D,x){let Q0=1,Z0=h0(P);if(Z0.width>x||Z0.height>x)Q0=x/Math.max(Z0.width,Z0.height);if(Q0<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let t=Math.floor(Q0*Z0.width),z0=Math.floor(Q0*Z0.height);if(E===void 0)E=M(t,z0);let O0=D?M(t,z0):E;return O0.width=t,O0.height=z0,O0.getContext("2d").drawImage(P,0,0,t,z0),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Z0.width+"x"+Z0.height+") to ("+t+"x"+z0+")."),O0}else{if("data"in P)console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Z0.width+"x"+Z0.height+").");return P}return P}function O(P){return P.generateMipmaps}function q(P){J.generateMipmap(P)}function C(P){if(P.isWebGLCubeRenderTarget)return J.TEXTURE_CUBE_MAP;if(P.isWebGL3DRenderTarget)return J.TEXTURE_3D;if(P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture)return J.TEXTURE_2D_ARRAY;return J.TEXTURE_2D}function k(P,D,x,Q0,Z0=!1){if(P!==null){if(J[P]!==void 0)return J[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let t=D;if(D===J.RED){if(x===J.FLOAT)t=J.R32F;if(x===J.HALF_FLOAT)t=J.R16F;if(x===J.UNSIGNED_BYTE)t=J.R8}if(D===J.RED_INTEGER){if(x===J.UNSIGNED_BYTE)t=J.R8UI;if(x===J.UNSIGNED_SHORT)t=J.R16UI;if(x===J.UNSIGNED_INT)t=J.R32UI;if(x===J.BYTE)t=J.R8I;if(x===J.SHORT)t=J.R16I;if(x===J.INT)t=J.R32I}if(D===J.RG){if(x===J.FLOAT)t=J.RG32F;if(x===J.HALF_FLOAT)t=J.RG16F;if(x===J.UNSIGNED_BYTE)t=J.RG8}if(D===J.RG_INTEGER){if(x===J.UNSIGNED_BYTE)t=J.RG8UI;if(x===J.UNSIGNED_SHORT)t=J.RG16UI;if(x===J.UNSIGNED_INT)t=J.RG32UI;if(x===J.BYTE)t=J.RG8I;if(x===J.SHORT)t=J.RG16I;if(x===J.INT)t=J.RG32I}if(D===J.RGB_INTEGER){if(x===J.UNSIGNED_BYTE)t=J.RGB8UI;if(x===J.UNSIGNED_SHORT)t=J.RGB16UI;if(x===J.UNSIGNED_INT)t=J.RGB32UI;if(x===J.BYTE)t=J.RGB8I;if(x===J.SHORT)t=J.RGB16I;if(x===J.INT)t=J.RGB32I}if(D===J.RGBA_INTEGER){if(x===J.UNSIGNED_BYTE)t=J.RGBA8UI;if(x===J.UNSIGNED_SHORT)t=J.RGBA16UI;if(x===J.UNSIGNED_INT)t=J.RGBA32UI;if(x===J.BYTE)t=J.RGBA8I;if(x===J.SHORT)t=J.RGBA16I;if(x===J.INT)t=J.RGBA32I}if(D===J.RGB){if(x===J.UNSIGNED_INT_5_9_9_9_REV)t=J.RGB9_E5;if(x===J.UNSIGNED_INT_10F_11F_11F_REV)t=J.R11F_G11F_B10F}if(D===J.RGBA){let z0=Z0?EZ:e0.getTransfer(Q0);if(x===J.FLOAT)t=J.RGBA32F;if(x===J.HALF_FLOAT)t=J.RGBA16F;if(x===J.UNSIGNED_BYTE)t=z0===N8?J.SRGB8_ALPHA8:J.RGBA8;if(x===J.UNSIGNED_SHORT_4_4_4_4)t=J.RGBA4;if(x===J.UNSIGNED_SHORT_5_5_5_1)t=J.RGB5_A1}if(t===J.R16F||t===J.R32F||t===J.RG16F||t===J.RG32F||t===J.RGBA16F||t===J.RGBA32F)Q.get("EXT_color_buffer_float");return t}function z(P,D){let x;if(P){if(D===null||D===aJ||D===rJ)x=J.DEPTH24_STENCIL8;else if(D===s9)x=J.DEPTH32F_STENCIL8;else if(D===f6)x=J.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(D===null||D===aJ||D===rJ)x=J.DEPTH_COMPONENT24;else if(D===s9)x=J.DEPTH_COMPONENT32F;else if(D===f6)x=J.DEPTH_COMPONENT16;return x}function S(P,D){if(O(P)===!0||P.isFramebufferTexture&&P.minFilter!==A9&&P.minFilter!==j8)return Math.log2(Math.max(D.width,D.height))+1;else if(P.mipmaps!==void 0&&P.mipmaps.length>0)return P.mipmaps.length;else if(P.isCompressedTexture&&Array.isArray(P.image))return D.mipmaps.length;else return 1}function I(P){let D=P.target;if(D.removeEventListener("dispose",I),b(D),D.isVideoTexture)G.delete(D)}function w(P){let D=P.target;D.removeEventListener("dispose",w),L(D)}function b(P){let D=Z.get(P);if(D.__webglInit===void 0)return;let x=P.source,Q0=N.get(x);if(Q0){let Z0=Q0[D.__cacheKey];if(Z0.usedTimes--,Z0.usedTimes===0)V(P);if(Object.keys(Q0).length===0)N.delete(x)}Z.remove(P)}function V(P){let D=Z.get(P);J.deleteTexture(D.__webglTexture);let x=P.source,Q0=N.get(x);delete Q0[D.__cacheKey],X.memory.textures--}function L(P){let D=Z.get(P);if(P.depthTexture)P.depthTexture.dispose(),Z.remove(P.depthTexture);if(P.isWebGLCubeRenderTarget)for(let Q0=0;Q0<6;Q0++){if(Array.isArray(D.__webglFramebuffer[Q0]))for(let Z0=0;Z0<D.__webglFramebuffer[Q0].length;Z0++)J.deleteFramebuffer(D.__webglFramebuffer[Q0][Z0]);else J.deleteFramebuffer(D.__webglFramebuffer[Q0]);if(D.__webglDepthbuffer)J.deleteRenderbuffer(D.__webglDepthbuffer[Q0])}else{if(Array.isArray(D.__webglFramebuffer))for(let Q0=0;Q0<D.__webglFramebuffer.length;Q0++)J.deleteFramebuffer(D.__webglFramebuffer[Q0]);else J.deleteFramebuffer(D.__webglFramebuffer);if(D.__webglDepthbuffer)J.deleteRenderbuffer(D.__webglDepthbuffer);if(D.__webglMultisampledFramebuffer)J.deleteFramebuffer(D.__webglMultisampledFramebuffer);if(D.__webglColorRenderbuffer){for(let Q0=0;Q0<D.__webglColorRenderbuffer.length;Q0++)if(D.__webglColorRenderbuffer[Q0])J.deleteRenderbuffer(D.__webglColorRenderbuffer[Q0])}if(D.__webglDepthRenderbuffer)J.deleteRenderbuffer(D.__webglDepthRenderbuffer)}let x=P.textures;for(let Q0=0,Z0=x.length;Q0<Z0;Q0++){let t=Z.get(x[Q0]);if(t.__webglTexture)J.deleteTexture(t.__webglTexture),X.memory.textures--;Z.remove(x[Q0])}Z.remove(P)}let _=0;function f(){_=0}function d(){let P=_;if(P>=W.maxTextures)console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+W.maxTextures);return _+=1,P}function h(P){let D=[];return D.push(P.wrapS),D.push(P.wrapT),D.push(P.wrapR||0),D.push(P.magFilter),D.push(P.minFilter),D.push(P.anisotropy),D.push(P.internalFormat),D.push(P.format),D.push(P.type),D.push(P.generateMipmaps),D.push(P.premultiplyAlpha),D.push(P.flipY),D.push(P.unpackAlignment),D.push(P.colorSpace),D.join()}function o(P,D){let x=Z.get(P);if(P.isVideoTexture)k0(P);if(P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&x.__version!==P.version){let Q0=P.image;if(Q0===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q0.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{H0(x,P,D);return}}else if(P.isExternalTexture)x.__webglTexture=P.sourceTexture?P.sourceTexture:null;$.bindTexture(J.TEXTURE_2D,x.__webglTexture,J.TEXTURE0+D)}function c(P,D){let x=Z.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&x.__version!==P.version){H0(x,P,D);return}$.bindTexture(J.TEXTURE_2D_ARRAY,x.__webglTexture,J.TEXTURE0+D)}function n(P,D){let x=Z.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&x.__version!==P.version){H0(x,P,D);return}$.bindTexture(J.TEXTURE_3D,x.__webglTexture,J.TEXTURE0+D)}function u(P,D){let x=Z.get(P);if(P.version>0&&x.__version!==P.version){U0(x,P,D);return}$.bindTexture(J.TEXTURE_CUBE_MAP,x.__webglTexture,J.TEXTURE0+D)}let G0={[oJ]:J.REPEAT,[r7]:J.CLAMP_TO_EDGE,[t7]:J.MIRRORED_REPEAT},X0={[A9]:J.NEAREST,[e7]:J.NEAREST_MIPMAP_NEAREST,[qJ]:J.NEAREST_MIPMAP_LINEAR,[j8]:J.LINEAR,[iJ]:J.LINEAR_MIPMAP_NEAREST,[S9]:J.LINEAR_MIPMAP_LINEAR},_0={[rY]:J.NEVER,[ZX]:J.ALWAYS,[tY]:J.LESS,[NZ]:J.LEQUAL,[eY]:J.EQUAL,[$X]:J.GEQUAL,[JX]:J.GREATER,[QX]:J.NOTEQUAL};function S0(P,D){if(D.type===s9&&Q.has("OES_texture_float_linear")===!1&&(D.magFilter===j8||D.magFilter===iJ||D.magFilter===qJ||D.magFilter===S9||D.minFilter===j8||D.minFilter===iJ||D.minFilter===qJ||D.minFilter===S9))console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(J.texParameteri(P,J.TEXTURE_WRAP_S,G0[D.wrapS]),J.texParameteri(P,J.TEXTURE_WRAP_T,G0[D.wrapT]),P===J.TEXTURE_3D||P===J.TEXTURE_2D_ARRAY)J.texParameteri(P,J.TEXTURE_WRAP_R,G0[D.wrapR]);if(J.texParameteri(P,J.TEXTURE_MAG_FILTER,X0[D.magFilter]),J.texParameteri(P,J.TEXTURE_MIN_FILTER,X0[D.minFilter]),D.compareFunction)J.texParameteri(P,J.TEXTURE_COMPARE_MODE,J.COMPARE_REF_TO_TEXTURE),J.texParameteri(P,J.TEXTURE_COMPARE_FUNC,_0[D.compareFunction]);if(Q.has("EXT_texture_filter_anisotropic")===!0){if(D.magFilter===A9)return;if(D.minFilter!==qJ&&D.minFilter!==S9)return;if(D.type===s9&&Q.has("OES_texture_float_linear")===!1)return;if(D.anisotropy>1||Z.get(D).__currentAnisotropy){let x=Q.get("EXT_texture_filter_anisotropic");J.texParameterf(P,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(D.anisotropy,W.getMaxAnisotropy())),Z.get(D).__currentAnisotropy=D.anisotropy}}}function l0(P,D){let x=!1;if(P.__webglInit===void 0)P.__webglInit=!0,D.addEventListener("dispose",I);let Q0=D.source,Z0=N.get(Q0);if(Z0===void 0)Z0={},N.set(Q0,Z0);let t=h(D);if(t!==P.__cacheKey){if(Z0[t]===void 0)Z0[t]={texture:J.createTexture(),usedTimes:0},X.memory.textures++,x=!0;Z0[t].usedTimes++;let z0=Z0[P.__cacheKey];if(z0!==void 0){if(Z0[P.__cacheKey].usedTimes--,z0.usedTimes===0)V(D)}P.__cacheKey=t,P.__webglTexture=Z0[t].texture}return x}function u0(P,D,x){return Math.floor(Math.floor(P/x)/D)}function a(P,D,x,Q0){let t=P.updateRanges;if(t.length===0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,D.width,D.height,x,Q0,D.data);else{t.sort((q0,V0)=>q0.start-V0.start);let z0=0;for(let q0=1;q0<t.length;q0++){let V0=t[z0],v0=t[q0],b0=V0.start+V0.count,B0=u0(v0.start,D.width,4),i0=u0(V0.start,D.width,4);if(v0.start<=b0+1&&B0===i0&&u0(v0.start+v0.count-1,D.width,4)===B0)V0.count=Math.max(V0.count,v0.start+v0.count-V0.start);else++z0,t[z0]=v0}t.length=z0+1;let O0=J.getParameter(J.UNPACK_ROW_LENGTH),I0=J.getParameter(J.UNPACK_SKIP_PIXELS),p0=J.getParameter(J.UNPACK_SKIP_ROWS);J.pixelStorei(J.UNPACK_ROW_LENGTH,D.width);for(let q0=0,V0=t.length;q0<V0;q0++){let v0=t[q0],b0=Math.floor(v0.start/4),B0=Math.ceil(v0.count/4),i0=b0%D.width,v=Math.floor(b0/D.width),D0=B0,R0=1;J.pixelStorei(J.UNPACK_SKIP_PIXELS,i0),J.pixelStorei(J.UNPACK_SKIP_ROWS,v),$.texSubImage2D(J.TEXTURE_2D,0,i0,v,D0,1,x,Q0,D.data)}P.clearUpdateRanges(),J.pixelStorei(J.UNPACK_ROW_LENGTH,O0),J.pixelStorei(J.UNPACK_SKIP_PIXELS,I0),J.pixelStorei(J.UNPACK_SKIP_ROWS,p0)}}function H0(P,D,x){let Q0=J.TEXTURE_2D;if(D.isDataArrayTexture||D.isCompressedArrayTexture)Q0=J.TEXTURE_2D_ARRAY;if(D.isData3DTexture)Q0=J.TEXTURE_3D;let Z0=l0(P,D),t=D.source;$.bindTexture(Q0,P.__webglTexture,J.TEXTURE0+x);let z0=Z.get(t);if(t.version!==z0.__version||Z0===!0){$.activeTexture(J.TEXTURE0+x);let O0=e0.getPrimaries(e0.workingColorSpace),I0=D.colorSpace===OJ?null:e0.getPrimaries(D.colorSpace),p0=D.colorSpace===OJ||O0===I0?J.NONE:J.BROWSER_DEFAULT_WEBGL;J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,D.flipY),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),J.pixelStorei(J.UNPACK_ALIGNMENT,D.unpackAlignment),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,p0);let q0=R(D.image,!1,W.maxTextureSize);q0=C0(D,q0);let V0=Y.convert(D.format,D.colorSpace),v0=Y.convert(D.type),b0=k(D.internalFormat,V0,v0,D.colorSpace,D.isVideoTexture);S0(Q0,D);let B0,i0=D.mipmaps,v=D.isVideoTexture!==!0,D0=z0.__version===void 0||Z0===!0,R0=t.dataReady,w0=S(D,q0);if(D.isDepthTexture){if(b0=z(D.format===x6,D.type),D0)if(v)$.texStorage2D(J.TEXTURE_2D,1,b0,q0.width,q0.height);else $.texImage2D(J.TEXTURE_2D,0,b0,q0.width,q0.height,0,V0,v0,null)}else if(D.isDataTexture)if(i0.length>0){if(v&&D0)$.texStorage2D(J.TEXTURE_2D,w0,b0,i0[0].width,i0[0].height);for(let E0=0,W0=i0.length;E0<W0;E0++)if(B0=i0[E0],v){if(R0)$.texSubImage2D(J.TEXTURE_2D,E0,0,0,B0.width,B0.height,V0,v0,B0.data)}else $.texImage2D(J.TEXTURE_2D,E0,b0,B0.width,B0.height,0,V0,v0,B0.data);D.generateMipmaps=!1}else if(v){if(D0)$.texStorage2D(J.TEXTURE_2D,w0,b0,q0.width,q0.height);if(R0)a(D,q0,V0,v0)}else $.texImage2D(J.TEXTURE_2D,0,b0,q0.width,q0.height,0,V0,v0,q0.data);else if(D.isCompressedTexture)if(D.isCompressedArrayTexture){if(v&&D0)$.texStorage3D(J.TEXTURE_2D_ARRAY,w0,b0,i0[0].width,i0[0].height,q0.depth);for(let E0=0,W0=i0.length;E0<W0;E0++)if(B0=i0[E0],D.format!==R9)if(V0!==null)if(v){if(R0)if(D.layerUpdates.size>0){let A0=mZ(B0.width,B0.height,D.format,D.type);for(let n0 of D.layerUpdates){let H8=B0.data.subarray(n0*A0/B0.data.BYTES_PER_ELEMENT,(n0+1)*A0/B0.data.BYTES_PER_ELEMENT);$.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,E0,0,0,n0,B0.width,B0.height,1,V0,H8)}D.clearLayerUpdates()}else $.compressedTexSubImage3D(J.TEXTURE_2D_ARRAY,E0,0,0,0,B0.width,B0.height,q0.depth,V0,B0.data)}else $.compressedTexImage3D(J.TEXTURE_2D_ARRAY,E0,b0,B0.width,B0.height,q0.depth,0,B0.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(v){if(R0)$.texSubImage3D(J.TEXTURE_2D_ARRAY,E0,0,0,0,B0.width,B0.height,q0.depth,V0,v0,B0.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,E0,b0,B0.width,B0.height,q0.depth,0,V0,v0,B0.data)}else{if(v&&D0)$.texStorage2D(J.TEXTURE_2D,w0,b0,i0[0].width,i0[0].height);for(let E0=0,W0=i0.length;E0<W0;E0++)if(B0=i0[E0],D.format!==R9)if(V0!==null)if(v){if(R0)$.compressedTexSubImage2D(J.TEXTURE_2D,E0,0,0,B0.width,B0.height,V0,B0.data)}else $.compressedTexImage2D(J.TEXTURE_2D,E0,b0,B0.width,B0.height,0,B0.data);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(v){if(R0)$.texSubImage2D(J.TEXTURE_2D,E0,0,0,B0.width,B0.height,V0,v0,B0.data)}else $.texImage2D(J.TEXTURE_2D,E0,b0,B0.width,B0.height,0,V0,v0,B0.data)}else if(D.isDataArrayTexture)if(v){if(D0)$.texStorage3D(J.TEXTURE_2D_ARRAY,w0,b0,q0.width,q0.height,q0.depth);if(R0)if(D.layerUpdates.size>0){let E0=mZ(q0.width,q0.height,D.format,D.type);for(let W0 of D.layerUpdates){let A0=q0.data.subarray(W0*E0/q0.data.BYTES_PER_ELEMENT,(W0+1)*E0/q0.data.BYTES_PER_ELEMENT);$.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,W0,q0.width,q0.height,1,V0,v0,A0)}D.clearLayerUpdates()}else $.texSubImage3D(J.TEXTURE_2D_ARRAY,0,0,0,0,q0.width,q0.height,q0.depth,V0,v0,q0.data)}else $.texImage3D(J.TEXTURE_2D_ARRAY,0,b0,q0.width,q0.height,q0.depth,0,V0,v0,q0.data);else if(D.isData3DTexture)if(v){if(D0)$.texStorage3D(J.TEXTURE_3D,w0,b0,q0.width,q0.height,q0.depth);if(R0)$.texSubImage3D(J.TEXTURE_3D,0,0,0,0,q0.width,q0.height,q0.depth,V0,v0,q0.data)}else $.texImage3D(J.TEXTURE_3D,0,b0,q0.width,q0.height,q0.depth,0,V0,v0,q0.data);else if(D.isFramebufferTexture){if(D0)if(v)$.texStorage2D(J.TEXTURE_2D,w0,b0,q0.width,q0.height);else{let{width:E0,height:W0}=q0;for(let A0=0;A0<w0;A0++)$.texImage2D(J.TEXTURE_2D,A0,b0,E0,W0,0,V0,v0,null),E0>>=1,W0>>=1}}else if(i0.length>0){if(v&&D0){let E0=h0(i0[0]);$.texStorage2D(J.TEXTURE_2D,w0,b0,E0.width,E0.height)}for(let E0=0,W0=i0.length;E0<W0;E0++)if(B0=i0[E0],v){if(R0)$.texSubImage2D(J.TEXTURE_2D,E0,0,0,V0,v0,B0)}else $.texImage2D(J.TEXTURE_2D,E0,b0,V0,v0,B0);D.generateMipmaps=!1}else if(v){if(D0){let E0=h0(q0);$.texStorage2D(J.TEXTURE_2D,w0,b0,E0.width,E0.height)}if(R0)$.texSubImage2D(J.TEXTURE_2D,0,0,0,V0,v0,q0)}else $.texImage2D(J.TEXTURE_2D,0,b0,V0,v0,q0);if(O(D))q(Q0);if(z0.__version=t.version,D.onUpdate)D.onUpdate(D)}P.__version=D.version}function U0(P,D,x){if(D.image.length!==6)return;let Q0=l0(P,D),Z0=D.source;$.bindTexture(J.TEXTURE_CUBE_MAP,P.__webglTexture,J.TEXTURE0+x);let t=Z.get(Z0);if(Z0.version!==t.__version||Q0===!0){$.activeTexture(J.TEXTURE0+x);let z0=e0.getPrimaries(e0.workingColorSpace),O0=D.colorSpace===OJ?null:e0.getPrimaries(D.colorSpace),I0=D.colorSpace===OJ||z0===O0?J.NONE:J.BROWSER_DEFAULT_WEBGL;J.pixelStorei(J.UNPACK_FLIP_Y_WEBGL,D.flipY),J.pixelStorei(J.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),J.pixelStorei(J.UNPACK_ALIGNMENT,D.unpackAlignment),J.pixelStorei(J.UNPACK_COLORSPACE_CONVERSION_WEBGL,I0);let p0=D.isCompressedTexture||D.image[0].isCompressedTexture,q0=D.image[0]&&D.image[0].isDataTexture,V0=[];for(let W0=0;W0<6;W0++){if(!p0&&!q0)V0[W0]=R(D.image[W0],!0,W.maxCubemapSize);else V0[W0]=q0?D.image[W0].image:D.image[W0];V0[W0]=C0(D,V0[W0])}let v0=V0[0],b0=Y.convert(D.format,D.colorSpace),B0=Y.convert(D.type),i0=k(D.internalFormat,b0,B0,D.colorSpace),v=D.isVideoTexture!==!0,D0=t.__version===void 0||Q0===!0,R0=Z0.dataReady,w0=S(D,v0);S0(J.TEXTURE_CUBE_MAP,D);let E0;if(p0){if(v&&D0)$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,i0,v0.width,v0.height);for(let W0=0;W0<6;W0++){E0=V0[W0].mipmaps;for(let A0=0;A0<E0.length;A0++){let n0=E0[A0];if(D.format!==R9)if(b0!==null)if(v){if(R0)$.compressedTexSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0,0,0,n0.width,n0.height,b0,n0.data)}else $.compressedTexImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0,i0,n0.width,n0.height,0,n0.data);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(v){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0,0,0,n0.width,n0.height,b0,B0,n0.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0,i0,n0.width,n0.height,0,b0,B0,n0.data)}}}else{if(E0=D.mipmaps,v&&D0){if(E0.length>0)w0++;let W0=h0(V0[0]);$.texStorage2D(J.TEXTURE_CUBE_MAP,w0,i0,W0.width,W0.height)}for(let W0=0;W0<6;W0++)if(q0){if(v){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,0,0,0,V0[W0].width,V0[W0].height,b0,B0,V0[W0].data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,0,i0,V0[W0].width,V0[W0].height,0,b0,B0,V0[W0].data);for(let A0=0;A0<E0.length;A0++){let H8=E0[A0].image[W0].image;if(v){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0+1,0,0,H8.width,H8.height,b0,B0,H8.data)}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0+1,i0,H8.width,H8.height,0,b0,B0,H8.data)}}else{if(v){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,0,0,0,b0,B0,V0[W0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,0,i0,b0,B0,V0[W0]);for(let A0=0;A0<E0.length;A0++){let n0=E0[A0];if(v){if(R0)$.texSubImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0+1,0,0,b0,B0,n0.image[W0])}else $.texImage2D(J.TEXTURE_CUBE_MAP_POSITIVE_X+W0,A0+1,i0,b0,B0,n0.image[W0])}}}if(O(D))q(J.TEXTURE_CUBE_MAP);if(t.__version=Z0.version,D.onUpdate)D.onUpdate(D)}P.__version=D.version}function F0(P,D,x,Q0,Z0,t){let z0=Y.convert(x.format,x.colorSpace),O0=Y.convert(x.type),I0=k(x.internalFormat,z0,O0,x.colorSpace),p0=Z.get(D),q0=Z.get(x);if(q0.__renderTarget=D,!p0.__hasExternalTextures){let V0=Math.max(1,D.width>>t),v0=Math.max(1,D.height>>t);if(Z0===J.TEXTURE_3D||Z0===J.TEXTURE_2D_ARRAY)$.texImage3D(Z0,t,I0,V0,v0,D.depth,0,z0,O0,null);else $.texImage2D(Z0,t,I0,V0,v0,0,z0,O0,null)}if($.bindFramebuffer(J.FRAMEBUFFER,P),e(D))H.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,Q0,Z0,q0.__webglTexture,0,$0(D));else if(Z0===J.TEXTURE_2D||Z0>=J.TEXTURE_CUBE_MAP_POSITIVE_X&&Z0<=J.TEXTURE_CUBE_MAP_NEGATIVE_Z)J.framebufferTexture2D(J.FRAMEBUFFER,Q0,Z0,q0.__webglTexture,t);$.bindFramebuffer(J.FRAMEBUFFER,null)}function r(P,D,x){if(J.bindRenderbuffer(J.RENDERBUFFER,P),D.depthBuffer){let Q0=D.depthTexture,Z0=Q0&&Q0.isDepthTexture?Q0.type:null,t=z(D.stencilBuffer,Z0),z0=D.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,O0=$0(D);if(e(D))H.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,O0,t,D.width,D.height);else if(x)J.renderbufferStorageMultisample(J.RENDERBUFFER,O0,t,D.width,D.height);else J.renderbufferStorage(J.RENDERBUFFER,t,D.width,D.height);J.framebufferRenderbuffer(J.FRAMEBUFFER,z0,J.RENDERBUFFER,P)}else{let Q0=D.textures;for(let Z0=0;Z0<Q0.length;Z0++){let t=Q0[Z0],z0=Y.convert(t.format,t.colorSpace),O0=Y.convert(t.type),I0=k(t.internalFormat,z0,O0,t.colorSpace),p0=$0(D);if(x&&e(D)===!1)J.renderbufferStorageMultisample(J.RENDERBUFFER,p0,I0,D.width,D.height);else if(e(D))H.renderbufferStorageMultisampleEXT(J.RENDERBUFFER,p0,I0,D.width,D.height);else J.renderbufferStorage(J.RENDERBUFFER,I0,D.width,D.height)}}J.bindRenderbuffer(J.RENDERBUFFER,null)}function J0(P,D){if(D&&D.isWebGLCubeRenderTarget)throw Error("Depth Texture with cube render targets is not supported");if($.bindFramebuffer(J.FRAMEBUFFER,P),!(D.depthTexture&&D.depthTexture.isDepthTexture))throw Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let Q0=Z.get(D.depthTexture);if(Q0.__renderTarget=D,!Q0.__webglTexture||D.depthTexture.image.width!==D.width||D.depthTexture.image.height!==D.height)D.depthTexture.image.width=D.width,D.depthTexture.image.height=D.height,D.depthTexture.needsUpdate=!0;o(D.depthTexture,0);let Z0=Q0.__webglTexture,t=$0(D);if(D.depthTexture.format===JQ)if(e(D))H.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,J.DEPTH_ATTACHMENT,J.TEXTURE_2D,Z0,0,t);else J.framebufferTexture2D(J.FRAMEBUFFER,J.DEPTH_ATTACHMENT,J.TEXTURE_2D,Z0,0);else if(D.depthTexture.format===x6)if(e(D))H.framebufferTexture2DMultisampleEXT(J.FRAMEBUFFER,J.DEPTH_STENCIL_ATTACHMENT,J.TEXTURE_2D,Z0,0,t);else J.framebufferTexture2D(J.FRAMEBUFFER,J.DEPTH_STENCIL_ATTACHMENT,J.TEXTURE_2D,Z0,0);else throw Error("Unknown depthTexture format")}function y0(P){let D=Z.get(P),x=P.isWebGLCubeRenderTarget===!0;if(D.__boundDepthTexture!==P.depthTexture){let Q0=P.depthTexture;if(D.__depthDisposeCallback)D.__depthDisposeCallback();if(Q0){let Z0=()=>{delete D.__boundDepthTexture,delete D.__depthDisposeCallback,Q0.removeEventListener("dispose",Z0)};Q0.addEventListener("dispose",Z0),D.__depthDisposeCallback=Z0}D.__boundDepthTexture=Q0}if(P.depthTexture&&!D.__autoAllocateDepthBuffer){if(x)throw Error("target.depthTexture not supported in Cube render targets");let Q0=P.texture.mipmaps;if(Q0&&Q0.length>0)J0(D.__webglFramebuffer[0],P);else J0(D.__webglFramebuffer,P)}else if(x){D.__webglDepthbuffer=[];for(let Q0=0;Q0<6;Q0++)if($.bindFramebuffer(J.FRAMEBUFFER,D.__webglFramebuffer[Q0]),D.__webglDepthbuffer[Q0]===void 0)D.__webglDepthbuffer[Q0]=J.createRenderbuffer(),r(D.__webglDepthbuffer[Q0],P,!1);else{let Z0=P.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,t=D.__webglDepthbuffer[Q0];J.bindRenderbuffer(J.RENDERBUFFER,t),J.framebufferRenderbuffer(J.FRAMEBUFFER,Z0,J.RENDERBUFFER,t)}}else{let Q0=P.texture.mipmaps;if(Q0&&Q0.length>0)$.bindFramebuffer(J.FRAMEBUFFER,D.__webglFramebuffer[0]);else $.bindFramebuffer(J.FRAMEBUFFER,D.__webglFramebuffer);if(D.__webglDepthbuffer===void 0)D.__webglDepthbuffer=J.createRenderbuffer(),r(D.__webglDepthbuffer,P,!1);else{let Z0=P.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,t=D.__webglDepthbuffer;J.bindRenderbuffer(J.RENDERBUFFER,t),J.framebufferRenderbuffer(J.FRAMEBUFFER,Z0,J.RENDERBUFFER,t)}}$.bindFramebuffer(J.FRAMEBUFFER,null)}function A(P,D,x){let Q0=Z.get(P);if(D!==void 0)F0(Q0.__webglFramebuffer,P,P.texture,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,0);if(x!==void 0)y0(P)}function j(P){let D=P.texture,x=Z.get(P),Q0=Z.get(D);P.addEventListener("dispose",w);let Z0=P.textures,t=P.isWebGLCubeRenderTarget===!0,z0=Z0.length>1;if(!z0){if(Q0.__webglTexture===void 0)Q0.__webglTexture=J.createTexture();Q0.__version=D.version,X.memory.textures++}if(t){x.__webglFramebuffer=[];for(let O0=0;O0<6;O0++)if(D.mipmaps&&D.mipmaps.length>0){x.__webglFramebuffer[O0]=[];for(let I0=0;I0<D.mipmaps.length;I0++)x.__webglFramebuffer[O0][I0]=J.createFramebuffer()}else x.__webglFramebuffer[O0]=J.createFramebuffer()}else{if(D.mipmaps&&D.mipmaps.length>0){x.__webglFramebuffer=[];for(let O0=0;O0<D.mipmaps.length;O0++)x.__webglFramebuffer[O0]=J.createFramebuffer()}else x.__webglFramebuffer=J.createFramebuffer();if(z0)for(let O0=0,I0=Z0.length;O0<I0;O0++){let p0=Z.get(Z0[O0]);if(p0.__webglTexture===void 0)p0.__webglTexture=J.createTexture(),X.memory.textures++}if(P.samples>0&&e(P)===!1){x.__webglMultisampledFramebuffer=J.createFramebuffer(),x.__webglColorRenderbuffer=[],$.bindFramebuffer(J.FRAMEBUFFER,x.__webglMultisampledFramebuffer);for(let O0=0;O0<Z0.length;O0++){let I0=Z0[O0];x.__webglColorRenderbuffer[O0]=J.createRenderbuffer(),J.bindRenderbuffer(J.RENDERBUFFER,x.__webglColorRenderbuffer[O0]);let p0=Y.convert(I0.format,I0.colorSpace),q0=Y.convert(I0.type),V0=k(I0.internalFormat,p0,q0,I0.colorSpace,P.isXRRenderTarget===!0),v0=$0(P);J.renderbufferStorageMultisample(J.RENDERBUFFER,v0,V0,P.width,P.height),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+O0,J.RENDERBUFFER,x.__webglColorRenderbuffer[O0])}if(J.bindRenderbuffer(J.RENDERBUFFER,null),P.depthBuffer)x.__webglDepthRenderbuffer=J.createRenderbuffer(),r(x.__webglDepthRenderbuffer,P,!0);$.bindFramebuffer(J.FRAMEBUFFER,null)}}if(t){$.bindTexture(J.TEXTURE_CUBE_MAP,Q0.__webglTexture),S0(J.TEXTURE_CUBE_MAP,D);for(let O0=0;O0<6;O0++)if(D.mipmaps&&D.mipmaps.length>0)for(let I0=0;I0<D.mipmaps.length;I0++)F0(x.__webglFramebuffer[O0][I0],P,D,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+O0,I0);else F0(x.__webglFramebuffer[O0],P,D,J.COLOR_ATTACHMENT0,J.TEXTURE_CUBE_MAP_POSITIVE_X+O0,0);if(O(D))q(J.TEXTURE_CUBE_MAP);$.unbindTexture()}else if(z0){for(let O0=0,I0=Z0.length;O0<I0;O0++){let p0=Z0[O0],q0=Z.get(p0),V0=J.TEXTURE_2D;if(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)V0=P.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(V0,q0.__webglTexture),S0(V0,p0),F0(x.__webglFramebuffer,P,p0,J.COLOR_ATTACHMENT0+O0,V0,0),O(p0))q(V0)}$.unbindTexture()}else{let O0=J.TEXTURE_2D;if(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)O0=P.isWebGL3DRenderTarget?J.TEXTURE_3D:J.TEXTURE_2D_ARRAY;if($.bindTexture(O0,Q0.__webglTexture),S0(O0,D),D.mipmaps&&D.mipmaps.length>0)for(let I0=0;I0<D.mipmaps.length;I0++)F0(x.__webglFramebuffer[I0],P,D,J.COLOR_ATTACHMENT0,O0,I0);else F0(x.__webglFramebuffer,P,D,J.COLOR_ATTACHMENT0,O0,0);if(O(D))q(O0);$.unbindTexture()}if(P.depthBuffer)y0(P)}function y(P){let D=P.textures;for(let x=0,Q0=D.length;x<Q0;x++){let Z0=D[x];if(O(Z0)){let t=C(P),z0=Z.get(Z0).__webglTexture;$.bindTexture(t,z0),q(t),$.unbindTexture()}}}let g=[],p=[];function Y0(P){if(P.samples>0){if(e(P)===!1){let{textures:D,width:x,height:Q0}=P,Z0=J.COLOR_BUFFER_BIT,t=P.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT,z0=Z.get(P),O0=D.length>1;if(O0)for(let p0=0;p0<D.length;p0++)$.bindFramebuffer(J.FRAMEBUFFER,z0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+p0,J.RENDERBUFFER,null),$.bindFramebuffer(J.FRAMEBUFFER,z0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+p0,J.TEXTURE_2D,null,0);$.bindFramebuffer(J.READ_FRAMEBUFFER,z0.__webglMultisampledFramebuffer);let I0=P.texture.mipmaps;if(I0&&I0.length>0)$.bindFramebuffer(J.DRAW_FRAMEBUFFER,z0.__webglFramebuffer[0]);else $.bindFramebuffer(J.DRAW_FRAMEBUFFER,z0.__webglFramebuffer);for(let p0=0;p0<D.length;p0++){if(P.resolveDepthBuffer){if(P.depthBuffer)Z0|=J.DEPTH_BUFFER_BIT;if(P.stencilBuffer&&P.resolveStencilBuffer)Z0|=J.STENCIL_BUFFER_BIT}if(O0){J.framebufferRenderbuffer(J.READ_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.RENDERBUFFER,z0.__webglColorRenderbuffer[p0]);let q0=Z.get(D[p0]).__webglTexture;J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0,J.TEXTURE_2D,q0,0)}if(J.blitFramebuffer(0,0,x,Q0,0,0,x,Q0,Z0,J.NEAREST),U===!0){if(g.length=0,p.length=0,g.push(J.COLOR_ATTACHMENT0+p0),P.depthBuffer&&P.resolveDepthBuffer===!1)g.push(t),p.push(t),J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,p);J.invalidateFramebuffer(J.READ_FRAMEBUFFER,g)}}if($.bindFramebuffer(J.READ_FRAMEBUFFER,null),$.bindFramebuffer(J.DRAW_FRAMEBUFFER,null),O0)for(let p0=0;p0<D.length;p0++){$.bindFramebuffer(J.FRAMEBUFFER,z0.__webglMultisampledFramebuffer),J.framebufferRenderbuffer(J.FRAMEBUFFER,J.COLOR_ATTACHMENT0+p0,J.RENDERBUFFER,z0.__webglColorRenderbuffer[p0]);let q0=Z.get(D[p0]).__webglTexture;$.bindFramebuffer(J.FRAMEBUFFER,z0.__webglFramebuffer),J.framebufferTexture2D(J.DRAW_FRAMEBUFFER,J.COLOR_ATTACHMENT0+p0,J.TEXTURE_2D,q0,0)}$.bindFramebuffer(J.DRAW_FRAMEBUFFER,z0.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&U){let D=P.stencilBuffer?J.DEPTH_STENCIL_ATTACHMENT:J.DEPTH_ATTACHMENT;J.invalidateFramebuffer(J.DRAW_FRAMEBUFFER,[D])}}}function $0(P){return Math.min(W.maxSamples,P.samples)}function e(P){let D=Z.get(P);return P.samples>0&&Q.has("WEBGL_multisampled_render_to_texture")===!0&&D.__useRenderToTexture!==!1}function k0(P){let D=X.render.frame;if(G.get(P)!==D)G.set(P,D),P.update()}function C0(P,D){let{colorSpace:x,format:Q0,type:Z0}=P;if(P.isCompressedTexture===!0||P.isVideoTexture===!0)return D;if(x!==h8&&x!==OJ)if(e0.getTransfer(x)===N8){if(Q0!==R9||Z0!==n9)console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else console.error("THREE.WebGLTextures: Unsupported texture color space:",x);return D}function h0(P){if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement)K.width=P.naturalWidth||P.width,K.height=P.naturalHeight||P.height;else if(typeof VideoFrame<"u"&&P instanceof VideoFrame)K.width=P.displayWidth,K.height=P.displayHeight;else K.width=P.width,K.height=P.height;return K}this.allocateTextureUnit=d,this.resetTextureUnits=f,this.setTexture2D=o,this.setTexture2DArray=c,this.setTexture3D=n,this.setTextureCube=u,this.rebindTextures=A,this.setupRenderTarget=j,this.updateRenderTargetMipmap=y,this.updateMultisampleRenderTarget=Y0,this.setupDepthRenderbuffer=y0,this.setupFrameBufferTexture=F0,this.useMultisampledRTT=e}function a5(J,Q){function $(Z,W=OJ){let Y,X=e0.getTransfer(W);if(Z===n9)return J.UNSIGNED_BYTE;if(Z===A$)return J.UNSIGNED_SHORT_4_4_4_4;if(Z===S$)return J.UNSIGNED_SHORT_5_5_5_1;if(Z===mY)return J.UNSIGNED_INT_5_9_9_9_REV;if(Z===dY)return J.UNSIGNED_INT_10F_11F_11F_REV;if(Z===pY)return J.BYTE;if(Z===lY)return J.SHORT;if(Z===f6)return J.UNSIGNED_SHORT;if(Z===T$)return J.INT;if(Z===aJ)return J.UNSIGNED_INT;if(Z===s9)return J.FLOAT;if(Z===h6)return J.HALF_FLOAT;if(Z===uY)return J.ALPHA;if(Z===cY)return J.RGB;if(Z===R9)return J.RGBA;if(Z===JQ)return J.DEPTH_COMPONENT;if(Z===x6)return J.DEPTH_STENCIL;if(Z===nY)return J.RED;if(Z===j$)return J.RED_INTEGER;if(Z===sY)return J.RG;if(Z===y$)return J.RG_INTEGER;if(Z===v$)return J.RGBA_INTEGER;if(Z===QQ||Z===$Q||Z===ZQ||Z===WQ)if(X===N8)if(Y=Q.get("WEBGL_compressed_texture_s3tc_srgb"),Y!==null){if(Z===QQ)return Y.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(Z===$Q)return Y.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(Z===ZQ)return Y.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(Z===WQ)return Y.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(Y=Q.get("WEBGL_compressed_texture_s3tc"),Y!==null){if(Z===QQ)return Y.COMPRESSED_RGB_S3TC_DXT1_EXT;if(Z===$Q)return Y.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(Z===ZQ)return Y.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(Z===WQ)return Y.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(Z===b$||Z===f$||Z===h$||Z===x$)if(Y=Q.get("WEBGL_compressed_texture_pvrtc"),Y!==null){if(Z===b$)return Y.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(Z===f$)return Y.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(Z===h$)return Y.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(Z===x$)return Y.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(Z===g$||Z===p$||Z===l$)if(Y=Q.get("WEBGL_compressed_texture_etc"),Y!==null){if(Z===g$||Z===p$)return X===N8?Y.COMPRESSED_SRGB8_ETC2:Y.COMPRESSED_RGB8_ETC2;if(Z===l$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:Y.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(Z===m$||Z===d$||Z===u$||Z===c$||Z===n$||Z===s$||Z===o$||Z===i$||Z===a$||Z===r$||Z===t$||Z===e$||Z===JZ||Z===QZ)if(Y=Q.get("WEBGL_compressed_texture_astc"),Y!==null){if(Z===m$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:Y.COMPRESSED_RGBA_ASTC_4x4_KHR;if(Z===d$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:Y.COMPRESSED_RGBA_ASTC_5x4_KHR;if(Z===u$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:Y.COMPRESSED_RGBA_ASTC_5x5_KHR;if(Z===c$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:Y.COMPRESSED_RGBA_ASTC_6x5_KHR;if(Z===n$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:Y.COMPRESSED_RGBA_ASTC_6x6_KHR;if(Z===s$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:Y.COMPRESSED_RGBA_ASTC_8x5_KHR;if(Z===o$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:Y.COMPRESSED_RGBA_ASTC_8x6_KHR;if(Z===i$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:Y.COMPRESSED_RGBA_ASTC_8x8_KHR;if(Z===a$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:Y.COMPRESSED_RGBA_ASTC_10x5_KHR;if(Z===r$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:Y.COMPRESSED_RGBA_ASTC_10x6_KHR;if(Z===t$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:Y.COMPRESSED_RGBA_ASTC_10x8_KHR;if(Z===e$)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:Y.COMPRESSED_RGBA_ASTC_10x10_KHR;if(Z===JZ)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:Y.COMPRESSED_RGBA_ASTC_12x10_KHR;if(Z===QZ)return X===N8?Y.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:Y.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(Z===$Z||Z===ZZ||Z===WZ)if(Y=Q.get("EXT_texture_compression_bptc"),Y!==null){if(Z===$Z)return X===N8?Y.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:Y.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(Z===ZZ)return Y.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(Z===WZ)return Y.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(Z===YZ||Z===XZ||Z===HZ||Z===UZ)if(Y=Q.get("EXT_texture_compression_rgtc"),Y!==null){if(Z===YZ)return Y.COMPRESSED_RED_RGTC1_EXT;if(Z===XZ)return Y.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(Z===HZ)return Y.COMPRESSED_RED_GREEN_RGTC2_EXT;if(Z===UZ)return Y.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(Z===rJ)return J.UNSIGNED_INT_24_8;return J[Z]!==void 0?J[Z]:null}return{convert:$}}var r5=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,t5=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class eX{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(J,Q){if(this.texture===null){let $=new MQ(J.texture);if(J.depthNear!==Q.depthNear||J.depthFar!==Q.depthFar)this.depthNear=J.depthNear,this.depthFar=J.depthFar;this.texture=$}}getMesh(J){if(this.texture!==null){if(this.mesh===null){let Q=J.cameras[0].viewport,$=new M9({vertexShader:r5,fragmentShader:t5,uniforms:{depthColor:{value:this.texture},depthWidth:{value:Q.z},depthHeight:{value:Q.w}}});this.mesh=new j0(new MJ(20,20),$)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class JH extends o9{constructor(J,Q){super();let $=this,Z=null,W=1,Y=null,X="local-floor",H=1,U=null,K=null,G=null,E=null,N=null,F=null,M=typeof XRWebGLBinding<"u",R=new eX,O={},q=Q.getContextAttributes(),C=null,k=null,z=[],S=[],I=new K0,w=null,b=new z8;b.viewport=new $8;let V=new z8;V.viewport=new $8;let L=[b,V],_=new gZ,f=null,d=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(a){let H0=z[a];if(H0===void 0)H0=new m6,z[a]=H0;return H0.getTargetRaySpace()},this.getControllerGrip=function(a){let H0=z[a];if(H0===void 0)H0=new m6,z[a]=H0;return H0.getGripSpace()},this.getHand=function(a){let H0=z[a];if(H0===void 0)H0=new m6,z[a]=H0;return H0.getHandSpace()};function h(a){let H0=S.indexOf(a.inputSource);if(H0===-1)return;let U0=z[H0];if(U0!==void 0)U0.update(a.inputSource,a.frame,U||Y),U0.dispatchEvent({type:a.type,data:a.inputSource})}function o(){Z.removeEventListener("select",h),Z.removeEventListener("selectstart",h),Z.removeEventListener("selectend",h),Z.removeEventListener("squeeze",h),Z.removeEventListener("squeezestart",h),Z.removeEventListener("squeezeend",h),Z.removeEventListener("end",o),Z.removeEventListener("inputsourceschange",c);for(let a=0;a<z.length;a++){let H0=S[a];if(H0===null)continue;S[a]=null,z[a].disconnect(H0)}f=null,d=null,R.reset();for(let a in O)delete O[a];J.setRenderTarget(C),N=null,E=null,G=null,Z=null,k=null,u0.stop(),$.isPresenting=!1,J.setPixelRatio(w),J.setSize(I.width,I.height,!1),$.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(a){if(W=a,$.isPresenting===!0)console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(a){if(X=a,$.isPresenting===!0)console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return U||Y},this.setReferenceSpace=function(a){U=a},this.getBaseLayer=function(){return E!==null?E:N},this.getBinding=function(){if(G===null&&M)G=new XRWebGLBinding(Z,Q);return G},this.getFrame=function(){return F},this.getSession=function(){return Z},this.setSession=async function(a){if(Z=a,Z!==null){if(C=J.getRenderTarget(),Z.addEventListener("select",h),Z.addEventListener("selectstart",h),Z.addEventListener("selectend",h),Z.addEventListener("squeeze",h),Z.addEventListener("squeezestart",h),Z.addEventListener("squeezeend",h),Z.addEventListener("end",o),Z.addEventListener("inputsourceschange",c),q.xrCompatible!==!0)await Q.makeXRCompatible();if(w=J.getPixelRatio(),J.getSize(I),!(M&&("createProjectionLayer"in XRWebGLBinding.prototype))){let U0={antialias:q.antialias,alpha:!0,depth:q.depth,stencil:q.stencil,framebufferScaleFactor:W};N=new XRWebGLLayer(Z,Q,U0),Z.updateRenderState({baseLayer:N}),J.setPixelRatio(1),J.setSize(N.framebufferWidth,N.framebufferHeight,!1),k=new j9(N.framebufferWidth,N.framebufferHeight,{format:R9,type:n9,colorSpace:J.outputColorSpace,stencilBuffer:q.stencil,resolveDepthBuffer:N.ignoreDepthValues===!1,resolveStencilBuffer:N.ignoreDepthValues===!1})}else{let U0=null,F0=null,r=null;if(q.depth)r=q.stencil?Q.DEPTH24_STENCIL8:Q.DEPTH_COMPONENT24,U0=q.stencil?x6:JQ,F0=q.stencil?rJ:aJ;let J0={colorFormat:Q.RGBA8,depthFormat:r,scaleFactor:W};G=this.getBinding(),E=G.createProjectionLayer(J0),Z.updateRenderState({layers:[E]}),J.setPixelRatio(1),J.setSize(E.textureWidth,E.textureHeight,!1),k=new j9(E.textureWidth,E.textureHeight,{format:R9,type:n9,depthTexture:new RQ(E.textureWidth,E.textureHeight,F0,void 0,void 0,void 0,void 0,void 0,void 0,U0),stencilBuffer:q.stencil,colorSpace:J.outputColorSpace,samples:q.antialias?4:0,resolveDepthBuffer:E.ignoreDepthValues===!1,resolveStencilBuffer:E.ignoreDepthValues===!1})}k.isXRRenderTarget=!0,this.setFoveation(H),U=null,Y=await Z.requestReferenceSpace(X),u0.setContext(Z),u0.start(),$.isPresenting=!0,$.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(Z!==null)return Z.environmentBlendMode},this.getDepthTexture=function(){return R.getDepthTexture()};function c(a){for(let H0=0;H0<a.removed.length;H0++){let U0=a.removed[H0],F0=S.indexOf(U0);if(F0>=0)S[F0]=null,z[F0].disconnect(U0)}for(let H0=0;H0<a.added.length;H0++){let U0=a.added[H0],F0=S.indexOf(U0);if(F0===-1){for(let J0=0;J0<z.length;J0++)if(J0>=S.length){S.push(U0),F0=J0;break}else if(S[J0]===null){S[J0]=U0,F0=J0;break}if(F0===-1)break}let r=z[F0];if(r)r.connect(U0)}}let n=new T,u=new T;function G0(a,H0,U0){n.setFromMatrixPosition(H0.matrixWorld),u.setFromMatrixPosition(U0.matrixWorld);let F0=n.distanceTo(u),r=H0.projectionMatrix.elements,J0=U0.projectionMatrix.elements,y0=r[14]/(r[10]-1),A=r[14]/(r[10]+1),j=(r[9]+1)/r[5],y=(r[9]-1)/r[5],g=(r[8]-1)/r[0],p=(J0[8]+1)/J0[0],Y0=y0*g,$0=y0*p,e=F0/(-g+p),k0=e*-g;if(H0.matrixWorld.decompose(a.position,a.quaternion,a.scale),a.translateX(k0),a.translateZ(e),a.matrixWorld.compose(a.position,a.quaternion,a.scale),a.matrixWorldInverse.copy(a.matrixWorld).invert(),r[10]===-1)a.projectionMatrix.copy(H0.projectionMatrix),a.projectionMatrixInverse.copy(H0.projectionMatrixInverse);else{let C0=y0+e,h0=A+e,P=Y0-k0,D=$0+(F0-k0),x=j*A/h0*C0,Q0=y*A/h0*C0;a.projectionMatrix.makePerspective(P,D,x,Q0,C0,h0),a.projectionMatrixInverse.copy(a.projectionMatrix).invert()}}function X0(a,H0){if(H0===null)a.matrixWorld.copy(a.matrix);else a.matrixWorld.multiplyMatrices(H0.matrixWorld,a.matrix);a.matrixWorldInverse.copy(a.matrixWorld).invert()}this.updateCamera=function(a){if(Z===null)return;let{near:H0,far:U0}=a;if(R.texture!==null){if(R.depthNear>0)H0=R.depthNear;if(R.depthFar>0)U0=R.depthFar}if(_.near=V.near=b.near=H0,_.far=V.far=b.far=U0,f!==_.near||d!==_.far)Z.updateRenderState({depthNear:_.near,depthFar:_.far}),f=_.near,d=_.far;_.layers.mask=a.layers.mask|6,b.layers.mask=_.layers.mask&3,V.layers.mask=_.layers.mask&5;let F0=a.parent,r=_.cameras;X0(_,F0);for(let J0=0;J0<r.length;J0++)X0(r[J0],F0);if(r.length===2)G0(_,b,V);else _.projectionMatrix.copy(b.projectionMatrix);_0(a,_,F0)};function _0(a,H0,U0){if(U0===null)a.matrix.copy(H0.matrixWorld);else a.matrix.copy(U0.matrixWorld),a.matrix.invert(),a.matrix.multiply(H0.matrixWorld);if(a.matrix.decompose(a.position,a.quaternion,a.scale),a.updateMatrixWorld(!0),a.projectionMatrix.copy(H0.projectionMatrix),a.projectionMatrixInverse.copy(H0.projectionMatrixInverse),a.isPerspectiveCamera)a.fov=KJ*2*Math.atan(1/a.projectionMatrix.elements[5]),a.zoom=1}this.getCamera=function(){return _},this.getFoveation=function(){if(E===null&&N===null)return;return H},this.setFoveation=function(a){if(H=a,E!==null)E.fixedFoveation=a;if(N!==null&&N.fixedFoveation!==void 0)N.fixedFoveation=a},this.hasDepthSensing=function(){return R.texture!==null},this.getDepthSensingMesh=function(){return R.getMesh(_)},this.getCameraTexture=function(a){return O[a]};let S0=null;function l0(a,H0){if(K=H0.getViewerPose(U||Y),F=H0,K!==null){let U0=K.views;if(N!==null)J.setRenderTargetFramebuffer(k,N.framebuffer),J.setRenderTarget(k);let F0=!1;if(U0.length!==_.cameras.length)_.cameras.length=0,F0=!0;for(let A=0;A<U0.length;A++){let j=U0[A],y=null;if(N!==null)y=N.getViewport(j);else{let p=G.getViewSubImage(E,j);if(y=p.viewport,A===0)J.setRenderTargetTextures(k,p.colorTexture,p.depthStencilTexture),J.setRenderTarget(k)}let g=L[A];if(g===void 0)g=new z8,g.layers.enable(A),g.viewport=new $8,L[A]=g;if(g.matrix.fromArray(j.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.projectionMatrix.fromArray(j.projectionMatrix),g.projectionMatrixInverse.copy(g.projectionMatrix).invert(),g.viewport.set(y.x,y.y,y.width,y.height),A===0)_.matrix.copy(g.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale);if(F0===!0)_.cameras.push(g)}let r=Z.enabledFeatures;if(r&&r.includes("depth-sensing")&&Z.depthUsage=="gpu-optimized"&&M){G=$.getBinding();let A=G.getDepthInformation(U0[0]);if(A&&A.isValid&&A.texture)R.init(A,Z.renderState)}if(r&&r.includes("camera-access")&&M){J.state.unbindTexture(),G=$.getBinding();for(let A=0;A<U0.length;A++){let j=U0[A].camera;if(j){let y=O[j];if(!y)y=new MQ,O[j]=y;let g=G.getCameraImage(j);y.sourceTexture=g}}}}for(let U0=0;U0<z.length;U0++){let F0=S[U0],r=z[U0];if(F0!==null&&r!==void 0)r.update(F0,H0,U||Y)}if(S0)S0(a,H0);if(H0.detectedPlanes)$.dispatchEvent({type:"planesdetected",data:H0});F=null}let u0=new dX;u0.setAnimationLoop(l0),this.setAnimationLoop=function(a){S0=a},this.dispose=function(){}}}var DJ=new S8,e5=new g0;function JN(J,Q){function $(O,q){if(O.matrixAutoUpdate===!0)O.updateMatrix();q.value.copy(O.matrix)}function Z(O,q){if(q.color.getRGB(O.fogColor.value,zZ(J)),q.isFog)O.fogNear.value=q.near,O.fogFar.value=q.far;else if(q.isFogExp2)O.fogDensity.value=q.density}function W(O,q,C,k,z){if(q.isMeshBasicMaterial)Y(O,q);else if(q.isMeshLambertMaterial)Y(O,q);else if(q.isMeshToonMaterial)Y(O,q),E(O,q);else if(q.isMeshPhongMaterial)Y(O,q),G(O,q);else if(q.isMeshStandardMaterial){if(Y(O,q),N(O,q),q.isMeshPhysicalMaterial)F(O,q,z)}else if(q.isMeshMatcapMaterial)Y(O,q),M(O,q);else if(q.isMeshDepthMaterial)Y(O,q);else if(q.isMeshDistanceMaterial)Y(O,q),R(O,q);else if(q.isMeshNormalMaterial)Y(O,q);else if(q.isLineBasicMaterial){if(X(O,q),q.isLineDashedMaterial)H(O,q)}else if(q.isPointsMaterial)U(O,q,C,k);else if(q.isSpriteMaterial)K(O,q);else if(q.isShadowMaterial)O.color.value.copy(q.color),O.opacity.value=q.opacity;else if(q.isShaderMaterial)q.uniformsNeedUpdate=!1}function Y(O,q){if(O.opacity.value=q.opacity,q.color)O.diffuse.value.copy(q.color);if(q.emissive)O.emissive.value.copy(q.emissive).multiplyScalar(q.emissiveIntensity);if(q.map)O.map.value=q.map,$(q.map,O.mapTransform);if(q.alphaMap)O.alphaMap.value=q.alphaMap,$(q.alphaMap,O.alphaMapTransform);if(q.bumpMap){if(O.bumpMap.value=q.bumpMap,$(q.bumpMap,O.bumpMapTransform),O.bumpScale.value=q.bumpScale,q.side===f8)O.bumpScale.value*=-1}if(q.normalMap){if(O.normalMap.value=q.normalMap,$(q.normalMap,O.normalMapTransform),O.normalScale.value.copy(q.normalScale),q.side===f8)O.normalScale.value.negate()}if(q.displacementMap)O.displacementMap.value=q.displacementMap,$(q.displacementMap,O.displacementMapTransform),O.displacementScale.value=q.displacementScale,O.displacementBias.value=q.displacementBias;if(q.emissiveMap)O.emissiveMap.value=q.emissiveMap,$(q.emissiveMap,O.emissiveMapTransform);if(q.specularMap)O.specularMap.value=q.specularMap,$(q.specularMap,O.specularMapTransform);if(q.alphaTest>0)O.alphaTest.value=q.alphaTest;let C=Q.get(q),k=C.envMap,z=C.envMapRotation;if(k){if(O.envMap.value=k,DJ.copy(z),DJ.x*=-1,DJ.y*=-1,DJ.z*=-1,k.isCubeTexture&&k.isRenderTargetTexture===!1)DJ.y*=-1,DJ.z*=-1;O.envMapRotation.value.setFromMatrix4(e5.makeRotationFromEuler(DJ)),O.flipEnvMap.value=k.isCubeTexture&&k.isRenderTargetTexture===!1?-1:1,O.reflectivity.value=q.reflectivity,O.ior.value=q.ior,O.refractionRatio.value=q.refractionRatio}if(q.lightMap)O.lightMap.value=q.lightMap,O.lightMapIntensity.value=q.lightMapIntensity,$(q.lightMap,O.lightMapTransform);if(q.aoMap)O.aoMap.value=q.aoMap,O.aoMapIntensity.value=q.aoMapIntensity,$(q.aoMap,O.aoMapTransform)}function X(O,q){if(O.diffuse.value.copy(q.color),O.opacity.value=q.opacity,q.map)O.map.value=q.map,$(q.map,O.mapTransform)}function H(O,q){O.dashSize.value=q.dashSize,O.totalSize.value=q.dashSize+q.gapSize,O.scale.value=q.scale}function U(O,q,C,k){if(O.diffuse.value.copy(q.color),O.opacity.value=q.opacity,O.size.value=q.size*C,O.scale.value=k*0.5,q.map)O.map.value=q.map,$(q.map,O.uvTransform);if(q.alphaMap)O.alphaMap.value=q.alphaMap,$(q.alphaMap,O.alphaMapTransform);if(q.alphaTest>0)O.alphaTest.value=q.alphaTest}function K(O,q){if(O.diffuse.value.copy(q.color),O.opacity.value=q.opacity,O.rotation.value=q.rotation,q.map)O.map.value=q.map,$(q.map,O.mapTransform);if(q.alphaMap)O.alphaMap.value=q.alphaMap,$(q.alphaMap,O.alphaMapTransform);if(q.alphaTest>0)O.alphaTest.value=q.alphaTest}function G(O,q){O.specular.value.copy(q.specular),O.shininess.value=Math.max(q.shininess,0.0001)}function E(O,q){if(q.gradientMap)O.gradientMap.value=q.gradientMap}function N(O,q){if(O.metalness.value=q.metalness,q.metalnessMap)O.metalnessMap.value=q.metalnessMap,$(q.metalnessMap,O.metalnessMapTransform);if(O.roughness.value=q.roughness,q.roughnessMap)O.roughnessMap.value=q.roughnessMap,$(q.roughnessMap,O.roughnessMapTransform);if(q.envMap)O.envMapIntensity.value=q.envMapIntensity}function F(O,q,C){if(O.ior.value=q.ior,q.sheen>0){if(O.sheenColor.value.copy(q.sheenColor).multiplyScalar(q.sheen),O.sheenRoughness.value=q.sheenRoughness,q.sheenColorMap)O.sheenColorMap.value=q.sheenColorMap,$(q.sheenColorMap,O.sheenColorMapTransform);if(q.sheenRoughnessMap)O.sheenRoughnessMap.value=q.sheenRoughnessMap,$(q.sheenRoughnessMap,O.sheenRoughnessMapTransform)}if(q.clearcoat>0){if(O.clearcoat.value=q.clearcoat,O.clearcoatRoughness.value=q.clearcoatRoughness,q.clearcoatMap)O.clearcoatMap.value=q.clearcoatMap,$(q.clearcoatMap,O.clearcoatMapTransform);if(q.clearcoatRoughnessMap)O.clearcoatRoughnessMap.value=q.clearcoatRoughnessMap,$(q.clearcoatRoughnessMap,O.clearcoatRoughnessMapTransform);if(q.clearcoatNormalMap){if(O.clearcoatNormalMap.value=q.clearcoatNormalMap,$(q.clearcoatNormalMap,O.clearcoatNormalMapTransform),O.clearcoatNormalScale.value.copy(q.clearcoatNormalScale),q.side===f8)O.clearcoatNormalScale.value.negate()}}if(q.dispersion>0)O.dispersion.value=q.dispersion;if(q.iridescence>0){if(O.iridescence.value=q.iridescence,O.iridescenceIOR.value=q.iridescenceIOR,O.iridescenceThicknessMinimum.value=q.iridescenceThicknessRange[0],O.iridescenceThicknessMaximum.value=q.iridescenceThicknessRange[1],q.iridescenceMap)O.iridescenceMap.value=q.iridescenceMap,$(q.iridescenceMap,O.iridescenceMapTransform);if(q.iridescenceThicknessMap)O.iridescenceThicknessMap.value=q.iridescenceThicknessMap,$(q.iridescenceThicknessMap,O.iridescenceThicknessMapTransform)}if(q.transmission>0){if(O.transmission.value=q.transmission,O.transmissionSamplerMap.value=C.texture,O.transmissionSamplerSize.value.set(C.width,C.height),q.transmissionMap)O.transmissionMap.value=q.transmissionMap,$(q.transmissionMap,O.transmissionMapTransform);if(O.thickness.value=q.thickness,q.thicknessMap)O.thicknessMap.value=q.thicknessMap,$(q.thicknessMap,O.thicknessMapTransform);O.attenuationDistance.value=q.attenuationDistance,O.attenuationColor.value.copy(q.attenuationColor)}if(q.anisotropy>0){if(O.anisotropyVector.value.set(q.anisotropy*Math.cos(q.anisotropyRotation),q.anisotropy*Math.sin(q.anisotropyRotation)),q.anisotropyMap)O.anisotropyMap.value=q.anisotropyMap,$(q.anisotropyMap,O.anisotropyMapTransform)}if(O.specularIntensity.value=q.specularIntensity,O.specularColor.value.copy(q.specularColor),q.specularColorMap)O.specularColorMap.value=q.specularColorMap,$(q.specularColorMap,O.specularColorMapTransform);if(q.specularIntensityMap)O.specularIntensityMap.value=q.specularIntensityMap,$(q.specularIntensityMap,O.specularIntensityMapTransform)}function M(O,q){if(q.matcap)O.matcap.value=q.matcap}function R(O,q){let C=Q.get(q).light;O.referencePosition.value.setFromMatrixPosition(C.matrixWorld),O.nearDistance.value=C.shadow.camera.near,O.farDistance.value=C.shadow.camera.far}return{refreshFogUniforms:Z,refreshMaterialUniforms:W}}function QN(J,Q,$,Z){let W={},Y={},X=[],H=J.getParameter(J.MAX_UNIFORM_BUFFER_BINDINGS);function U(C,k){let z=k.program;Z.uniformBlockBinding(C,z)}function K(C,k){let z=W[C.id];if(z===void 0)M(C),z=G(C),W[C.id]=z,C.addEventListener("dispose",O);let S=k.program;Z.updateUBOMapping(C,S);let I=Q.render.frame;if(Y[C.id]!==I)N(C),Y[C.id]=I}function G(C){let k=E();C.__bindingPointIndex=k;let z=J.createBuffer(),S=C.__size,I=C.usage;return J.bindBuffer(J.UNIFORM_BUFFER,z),J.bufferData(J.UNIFORM_BUFFER,S,I),J.bindBuffer(J.UNIFORM_BUFFER,null),J.bindBufferBase(J.UNIFORM_BUFFER,k,z),z}function E(){for(let C=0;C<H;C++)if(X.indexOf(C)===-1)return X.push(C),C;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function N(C){let k=W[C.id],z=C.uniforms,S=C.__cache;J.bindBuffer(J.UNIFORM_BUFFER,k);for(let I=0,w=z.length;I<w;I++){let b=Array.isArray(z[I])?z[I]:[z[I]];for(let V=0,L=b.length;V<L;V++){let _=b[V];if(F(_,I,V,S)===!0){let f=_.__offset,d=Array.isArray(_.value)?_.value:[_.value],h=0;for(let o=0;o<d.length;o++){let c=d[o],n=R(c);if(typeof c==="number"||typeof c==="boolean")_.__data[0]=c,J.bufferSubData(J.UNIFORM_BUFFER,f+h,_.__data);else if(c.isMatrix3)_.__data[0]=c.elements[0],_.__data[1]=c.elements[1],_.__data[2]=c.elements[2],_.__data[3]=0,_.__data[4]=c.elements[3],_.__data[5]=c.elements[4],_.__data[6]=c.elements[5],_.__data[7]=0,_.__data[8]=c.elements[6],_.__data[9]=c.elements[7],_.__data[10]=c.elements[8],_.__data[11]=0;else c.toArray(_.__data,h),h+=n.storage/Float32Array.BYTES_PER_ELEMENT}J.bufferSubData(J.UNIFORM_BUFFER,f,_.__data)}}}J.bindBuffer(J.UNIFORM_BUFFER,null)}function F(C,k,z,S){let I=C.value,w=k+"_"+z;if(S[w]===void 0){if(typeof I==="number"||typeof I==="boolean")S[w]=I;else S[w]=I.clone();return!0}else{let b=S[w];if(typeof I==="number"||typeof I==="boolean"){if(b!==I)return S[w]=I,!0}else if(b.equals(I)===!1)return b.copy(I),!0}return!1}function M(C){let k=C.uniforms,z=0,S=16;for(let w=0,b=k.length;w<b;w++){let V=Array.isArray(k[w])?k[w]:[k[w]];for(let L=0,_=V.length;L<_;L++){let f=V[L],d=Array.isArray(f.value)?f.value:[f.value];for(let h=0,o=d.length;h<o;h++){let c=d[h],n=R(c),u=z%S,G0=u%n.boundary,X0=u+G0;if(z+=G0,X0!==0&&S-X0<n.storage)z+=S-X0;f.__data=new Float32Array(n.storage/Float32Array.BYTES_PER_ELEMENT),f.__offset=z,z+=n.storage}}}let I=z%S;if(I>0)z+=S-I;return C.__size=z,C.__cache={},this}function R(C){let k={boundary:0,storage:0};if(typeof C==="number"||typeof C==="boolean")k.boundary=4,k.storage=4;else if(C.isVector2)k.boundary=8,k.storage=8;else if(C.isVector3||C.isColor)k.boundary=16,k.storage=12;else if(C.isVector4)k.boundary=16,k.storage=16;else if(C.isMatrix3)k.boundary=48,k.storage=48;else if(C.isMatrix4)k.boundary=64,k.storage=64;else if(C.isTexture)console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.");else console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",C);return k}function O(C){let k=C.target;k.removeEventListener("dispose",O);let z=X.indexOf(k.__bindingPointIndex);X.splice(z,1),J.deleteBuffer(W[k.id]),delete W[k.id],delete Y[k.id]}function q(){for(let C in W)J.deleteBuffer(W[C]);X=[],W={},Y={}}return{bind:U,update:K,dispose:q}}class J7{constructor(J={}){let{canvas:Q=WX(),context:$=null,depth:Z=!0,stencil:W=!1,alpha:Y=!1,antialias:X=!1,premultipliedAlpha:H=!0,preserveDrawingBuffer:U=!1,powerPreference:K="default",failIfMajorPerformanceCaveat:G=!1,reversedDepthBuffer:E=!1}=J;this.isWebGLRenderer=!0;let N;if($!==null){if(typeof WebGLRenderingContext<"u"&&$ instanceof WebGLRenderingContext)throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");N=$.getContextAttributes().alpha}else N=Y;let F=new Uint32Array(4),M=new Int32Array(4),R=null,O=null,q=[],C=[];this.domElement=Q,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=T9,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,z=!1;this._outputColorSpace=l8;let S=0,I=0,w=null,b=-1,V=null,L=new $8,_=new $8,f=null,d=new d0(0),h=0,o=Q.width,c=Q.height,n=1,u=null,G0=null,X0=new $8(0,0,o,c),_0=new $8(0,0,o,c),S0=!1,l0=new n6,u0=!1,a=!1,H0=new g0,U0=new T,F0=new $8,r={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},J0=!1;function y0(){return w===null?n:1}let A=$;function j(B,l){return Q.getContext(B,l)}try{let B={alpha:!0,depth:Z,stencil:W,antialias:X,premultipliedAlpha:H,preserveDrawingBuffer:U,powerPreference:K,failIfMajorPerformanceCaveat:G};if("setAttribute"in Q)Q.setAttribute("data-engine",`three.js r${XY}`);if(Q.addEventListener("webglcontextlost",D0,!1),Q.addEventListener("webglcontextrestored",R0,!1),Q.addEventListener("webglcontextcreationerror",w0,!1),A===null){if(A=j("webgl2",B),A===null)if(j("webgl2"))throw Error("Error creating WebGL context with your selected attributes.");else throw Error("Error creating WebGL context.")}}catch(B){throw console.error("THREE.WebGLRenderer: "+B.message),B}let y,g,p,Y0,$0,e,k0,C0,h0,P,D,x,Q0,Z0,t,z0,O0,I0,p0,q0,V0,v0,b0,B0;function i0(){if(y=new DE(A),y.init(),v0=new a5(A,y),g=new NE(A,y,J,v0),p=new o5(A,y),g.reversedDepthBuffer&&E)p.buffers.depth.setReversed(!0);Y0=new VE(A),$0=new b5,e=new i5(A,y,p,$0,g,v0,Y0),k0=new OE(k),C0=new kE(k),h0=new wK(A),b0=new GE(A,h0),P=new LE(A,h0,Y0,b0),D=new CE(A,P,h0,Y0),p0=new BE(A,g,e),z0=new qE($0),x=new v5(k,k0,C0,y,g,b0,z0),Q0=new JN(k,$0),Z0=new h5,t=new d5(y),I0=new KE(k,k0,C0,p,D,N,H),O0=new n5(k,D,g),B0=new QN(A,Y0,g,p),q0=new EE(A,y,Y0),V0=new zE(A,y,Y0),Y0.programs=x.programs,k.capabilities=g,k.extensions=y,k.properties=$0,k.renderLists=Z0,k.shadowMap=O0,k.state=p,k.info=Y0}i0();let v=new JH(k,A);this.xr=v,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let B=y.get("WEBGL_lose_context");if(B)B.loseContext()},this.forceContextRestore=function(){let B=y.get("WEBGL_lose_context");if(B)B.restoreContext()},this.getPixelRatio=function(){return n},this.setPixelRatio=function(B){if(B===void 0)return;n=B,this.setSize(o,c,!1)},this.getSize=function(B){return B.set(o,c)},this.setSize=function(B,l,s=!0){if(v.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}if(o=B,c=l,Q.width=Math.floor(B*n),Q.height=Math.floor(l*n),s===!0)Q.style.width=B+"px",Q.style.height=l+"px";this.setViewport(0,0,B,l)},this.getDrawingBufferSize=function(B){return B.set(o*n,c*n).floor()},this.setDrawingBufferSize=function(B,l,s){o=B,c=l,n=s,Q.width=Math.floor(B*s),Q.height=Math.floor(l*s),this.setViewport(0,0,B,l)},this.getCurrentViewport=function(B){return B.copy(L)},this.getViewport=function(B){return B.copy(X0)},this.setViewport=function(B,l,s,i){if(B.isVector4)X0.set(B.x,B.y,B.z,B.w);else X0.set(B,l,s,i);p.viewport(L.copy(X0).multiplyScalar(n).round())},this.getScissor=function(B){return B.copy(_0)},this.setScissor=function(B,l,s,i){if(B.isVector4)_0.set(B.x,B.y,B.z,B.w);else _0.set(B,l,s,i);p.scissor(_.copy(_0).multiplyScalar(n).round())},this.getScissorTest=function(){return S0},this.setScissorTest=function(B){p.setScissorTest(S0=B)},this.setOpaqueSort=function(B){u=B},this.setTransparentSort=function(B){G0=B},this.getClearColor=function(B){return B.copy(I0.getClearColor())},this.setClearColor=function(){I0.setClearColor(...arguments)},this.getClearAlpha=function(){return I0.getClearAlpha()},this.setClearAlpha=function(){I0.setClearAlpha(...arguments)},this.clear=function(B=!0,l=!0,s=!0){let i=0;if(B){let m=!1;if(w!==null){let N0=w.texture.format;m=N0===v$||N0===y$||N0===j$}if(m){let N0=w.texture.type,L0=N0===n9||N0===aJ||N0===f6||N0===rJ||N0===A$||N0===S$,T0=I0.getClearColor(),P0=I0.getClearAlpha(),m0=T0.r,c0=T0.g,f0=T0.b;if(L0)F[0]=m0,F[1]=c0,F[2]=f0,F[3]=P0,A.clearBufferuiv(A.COLOR,0,F);else M[0]=m0,M[1]=c0,M[2]=f0,M[3]=P0,A.clearBufferiv(A.COLOR,0,M)}else i|=A.COLOR_BUFFER_BIT}if(l)i|=A.DEPTH_BUFFER_BIT;if(s)i|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);A.clear(i)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){Q.removeEventListener("webglcontextlost",D0,!1),Q.removeEventListener("webglcontextrestored",R0,!1),Q.removeEventListener("webglcontextcreationerror",w0,!1),I0.dispose(),Z0.dispose(),t.dispose(),$0.dispose(),k0.dispose(),C0.dispose(),D.dispose(),b0.dispose(),B0.dispose(),x.dispose(),v.dispose(),v.removeEventListener("sessionstart",E9),v.removeEventListener("sessionend",N9),ZJ.stop()};function D0(B){B.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),z=!0}function R0(){console.log("THREE.WebGLRenderer: Context Restored."),z=!1;let B=Y0.autoReset,l=O0.enabled,s=O0.autoUpdate,i=O0.needsUpdate,m=O0.type;i0(),Y0.autoReset=B,O0.enabled=l,O0.autoUpdate=s,O0.needsUpdate=i,O0.type=m}function w0(B){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",B.statusMessage)}function E0(B){let l=B.target;l.removeEventListener("dispose",E0),W0(l)}function W0(B){A0(B),$0.remove(B)}function A0(B){let l=$0.get(B).programs;if(l!==void 0){if(l.forEach(function(s){x.releaseProgram(s)}),B.isShaderMaterial)x.releaseShaderCache(B)}}this.renderBufferDirect=function(B,l,s,i,m,N0){if(l===null)l=r;let L0=m.isMesh&&m.matrixWorld.determinant()<0,T0=aH(B,l,s,i,m);p.setMaterial(i,L0);let P0=s.index,m0=1;if(i.wireframe===!0){if(P0=P.getWireframeAttribute(s),P0===void 0)return;m0=2}let c0=s.drawRange,f0=s.attributes.position,t0=c0.start*m0,X8=(c0.start+c0.count)*m0;if(N0!==null)t0=Math.max(t0,N0.start*m0),X8=Math.min(X8,(N0.start+N0.count)*m0);if(P0!==null)t0=Math.max(t0,0),X8=Math.min(X8,P0.count);else if(f0!==void 0&&f0!==null)t0=Math.max(t0,0),X8=Math.min(X8,f0.count);let L8=X8-t0;if(L8<0||L8===1/0)return;b0.setup(m,i,T0,s,P0);let q8,U8=q0;if(P0!==null)q8=h0.get(P0),U8=V0,U8.setIndex(q8);if(m.isMesh)if(i.wireframe===!0)p.setLineWidth(i.wireframeLinewidth*y0()),U8.setMode(A.LINES);else U8.setMode(A.TRIANGLES);else if(m.isLine){let x0=i.linewidth;if(x0===void 0)x0=1;if(p.setLineWidth(x0*y0()),m.isLineSegments)U8.setMode(A.LINES);else if(m.isLineLoop)U8.setMode(A.LINE_LOOP);else U8.setMode(A.LINE_STRIP)}else if(m.isPoints)U8.setMode(A.POINTS);else if(m.isSprite)U8.setMode(A.TRIANGLES);if(m.isBatchedMesh)if(m._multiDrawInstances!==null)uJ("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),U8.renderMultiDrawInstances(m._multiDrawStarts,m._multiDrawCounts,m._multiDrawCount,m._multiDrawInstances);else if(!y.get("WEBGL_multi_draw")){let{_multiDrawStarts:x0,_multiDrawCounts:F8,_multiDrawCount:Q8}=m,d8=P0?h0.get(P0).bytesPerElement:1,PJ=$0.get(i).currentProgram.getUniforms();for(let u8=0;u8<Q8;u8++)PJ.setValue(A,"_gl_DrawID",u8),U8.render(x0[u8]/d8,F8[u8])}else U8.renderMultiDraw(m._multiDrawStarts,m._multiDrawCounts,m._multiDrawCount);else if(m.isInstancedMesh)U8.renderInstances(t0,L8,m.count);else if(s.isInstancedBufferGeometry){let x0=s._maxInstanceCount!==void 0?s._maxInstanceCount:1/0,F8=Math.min(s.instanceCount,x0);U8.renderInstances(t0,L8,F8)}else U8.render(t0,L8)};function n0(B,l,s){if(B.transparent===!0&&B.side===J9&&B.forceSinglePass===!1)B.side=f8,B.needsUpdate=!0,E7(B,l,s),B.side=u9,B.needsUpdate=!0,E7(B,l,s),B.side=J9;else E7(B,l,s)}this.compile=function(B,l,s=null){if(s===null)s=B;if(O=t.get(s),O.init(l),C.push(O),s.traverseVisible(function(m){if(m.isLight&&m.layers.test(l.layers)){if(O.pushLight(m),m.castShadow)O.pushShadow(m)}}),B!==s)B.traverseVisible(function(m){if(m.isLight&&m.layers.test(l.layers)){if(O.pushLight(m),m.castShadow)O.pushShadow(m)}});O.setupLights();let i=new Set;return B.traverse(function(m){if(!(m.isMesh||m.isPoints||m.isLine||m.isSprite))return;let N0=m.material;if(N0)if(Array.isArray(N0))for(let L0=0;L0<N0.length;L0++){let T0=N0[L0];n0(T0,s,m),i.add(T0)}else n0(N0,s,m),i.add(N0)}),O=C.pop(),i},this.compileAsync=function(B,l,s=null){let i=this.compile(B,l,s);return new Promise((m)=>{function N0(){if(i.forEach(function(L0){if($0.get(L0).currentProgram.isReady())i.delete(L0)}),i.size===0){m(B);return}setTimeout(N0,10)}if(y.get("KHR_parallel_shader_compile")!==null)N0();else setTimeout(N0,10)})};let H8=null;function Y8(B){if(H8)H8(B)}function E9(){ZJ.stop()}function N9(){ZJ.start()}let ZJ=new dX;if(ZJ.setAnimationLoop(Y8),typeof self<"u")ZJ.setContext(self);this.setAnimationLoop=function(B){H8=B,v.setAnimationLoop(B),B===null?ZJ.stop():ZJ.start()},v.addEventListener("sessionstart",E9),v.addEventListener("sessionend",N9),this.render=function(B,l){if(l!==void 0&&l.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;if(B.matrixWorldAutoUpdate===!0)B.updateMatrixWorld();if(l.parent===null&&l.matrixWorldAutoUpdate===!0)l.updateMatrixWorld();if(v.enabled===!0&&v.isPresenting===!0){if(v.cameraAutoUpdate===!0)v.updateCamera(l);l=v.getCamera()}if(B.isScene===!0)B.onBeforeRender(k,B,l,w);if(O=t.get(B,C.length),O.init(l),C.push(O),H0.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse),l0.setFromProjectionMatrix(H0,OZ,l.reversedDepth),a=this.localClippingEnabled,u0=z0.init(this.clippingPlanes,a),R=Z0.get(B,q.length),R.init(),q.push(R),v.enabled===!0&&v.isPresenting===!0){let N0=k.xr.getDepthSensingMesh();if(N0!==null)lQ(N0,l,-1/0,k.sortObjects)}if(lQ(B,l,0,k.sortObjects),R.finish(),k.sortObjects===!0)R.sort(u,G0);if(J0=v.enabled===!1||v.isPresenting===!1||v.hasDepthSensing()===!1,J0)I0.addToRenderList(R,B);if(this.info.render.frame++,u0===!0)z0.beginShadows();let s=O.state.shadowsArray;if(O0.render(s,B,l),u0===!0)z0.endShadows();if(this.info.autoReset===!0)this.info.reset();let{opaque:i,transmissive:m}=R;if(O.setupLights(),l.isArrayCamera){let N0=l.cameras;if(m.length>0)for(let L0=0,T0=N0.length;L0<T0;L0++){let P0=N0[L0];OW(i,m,B,P0)}if(J0)I0.render(B);for(let L0=0,T0=N0.length;L0<T0;L0++){let P0=N0[L0];qW(R,B,P0,P0.viewport)}}else{if(m.length>0)OW(i,m,B,l);if(J0)I0.render(B);qW(R,B,l)}if(w!==null&&I===0)e.updateMultisampleRenderTarget(w),e.updateRenderTargetMipmap(w);if(B.isScene===!0)B.onAfterRender(k,B,l);if(b0.resetDefaultState(),b=-1,V=null,C.pop(),C.length>0){if(O=C[C.length-1],u0===!0)z0.setGlobalState(k.clippingPlanes,O.state.camera)}else O=null;if(q.pop(),q.length>0)R=q[q.length-1];else R=null};function lQ(B,l,s,i){if(B.visible===!1)return;if(B.layers.test(l.layers)){if(B.isGroup)s=B.renderOrder;else if(B.isLOD){if(B.autoUpdate===!0)B.update(l)}else if(B.isLight){if(O.pushLight(B),B.castShadow)O.pushShadow(B)}else if(B.isSprite){if(!B.frustumCulled||l0.intersectsSprite(B)){if(i)F0.setFromMatrixPosition(B.matrixWorld).applyMatrix4(H0);let L0=D.update(B),T0=B.material;if(T0.visible)R.push(B,L0,T0,s,F0.z,null)}}else if(B.isMesh||B.isLine||B.isPoints){if(!B.frustumCulled||l0.intersectsObject(B)){let L0=D.update(B),T0=B.material;if(i){if(B.boundingSphere!==void 0){if(B.boundingSphere===null)B.computeBoundingSphere();F0.copy(B.boundingSphere.center)}else{if(L0.boundingSphere===null)L0.computeBoundingSphere();F0.copy(L0.boundingSphere.center)}F0.applyMatrix4(B.matrixWorld).applyMatrix4(H0)}if(Array.isArray(T0)){let P0=L0.groups;for(let m0=0,c0=P0.length;m0<c0;m0++){let f0=P0[m0],t0=T0[f0.materialIndex];if(t0&&t0.visible)R.push(B,L0,t0,s,F0.z,f0)}}else if(T0.visible)R.push(B,L0,T0,s,F0.z,null)}}}let N0=B.children;for(let L0=0,T0=N0.length;L0<T0;L0++)lQ(N0[L0],l,s,i)}function qW(B,l,s,i){let{opaque:m,transmissive:N0,transparent:L0}=B;if(O.setupLightsView(s),u0===!0)z0.setGlobalState(k.clippingPlanes,s);if(i)p.viewport(L.copy(i));if(m.length>0)G7(m,l,s);if(N0.length>0)G7(N0,l,s);if(L0.length>0)G7(L0,l,s);p.buffers.depth.setTest(!0),p.buffers.depth.setMask(!0),p.buffers.color.setMask(!0),p.setPolygonOffset(!1)}function OW(B,l,s,i){if((s.isScene===!0?s.overrideMaterial:null)!==null)return;if(O.state.transmissionRenderTarget[i.id]===void 0)O.state.transmissionRenderTarget[i.id]=new j9(1,1,{generateMipmaps:!0,type:y.has("EXT_color_buffer_half_float")||y.has("EXT_color_buffer_float")?h6:n9,minFilter:S9,samples:4,stencilBuffer:W,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:e0.workingColorSpace});let N0=O.state.transmissionRenderTarget[i.id],L0=i.viewport||L;N0.setSize(L0.z*k.transmissionResolutionScale,L0.w*k.transmissionResolutionScale);let T0=k.getRenderTarget(),P0=k.getActiveCubeFace(),m0=k.getActiveMipmapLevel();if(k.setRenderTarget(N0),k.getClearColor(d),h=k.getClearAlpha(),h<1)k.setClearColor(16777215,0.5);if(k.clear(),J0)I0.render(s);let c0=k.toneMapping;k.toneMapping=T9;let f0=i.viewport;if(i.viewport!==void 0)i.viewport=void 0;if(O.setupLightsView(i),u0===!0)z0.setGlobalState(k.clippingPlanes,i);if(G7(B,s,i),e.updateMultisampleRenderTarget(N0),e.updateRenderTargetMipmap(N0),y.has("WEBGL_multisampled_render_to_texture")===!1){let t0=!1;for(let X8=0,L8=l.length;X8<L8;X8++){let q8=l[X8],U8=q8.object,x0=q8.geometry,F8=q8.material,Q8=q8.group;if(F8.side===J9&&U8.layers.test(i.layers)){let d8=F8.side;F8.side=f8,F8.needsUpdate=!0,FW(U8,s,i,x0,F8,Q8),F8.side=d8,F8.needsUpdate=!0,t0=!0}}if(t0===!0)e.updateMultisampleRenderTarget(N0),e.updateRenderTargetMipmap(N0)}if(k.setRenderTarget(T0,P0,m0),k.setClearColor(d,h),f0!==void 0)i.viewport=f0;k.toneMapping=c0}function G7(B,l,s){let i=l.isScene===!0?l.overrideMaterial:null;for(let m=0,N0=B.length;m<N0;m++){let L0=B[m],T0=L0.object,P0=L0.geometry,m0=L0.group,c0=L0.material;if(c0.allowOverride===!0&&i!==null)c0=i;if(T0.layers.test(s.layers))FW(T0,l,s,P0,c0,m0)}}function FW(B,l,s,i,m,N0){if(B.onBeforeRender(k,l,s,i,m,N0),B.modelViewMatrix.multiplyMatrices(s.matrixWorldInverse,B.matrixWorld),B.normalMatrix.getNormalMatrix(B.modelViewMatrix),m.onBeforeRender(k,l,s,i,B,N0),m.transparent===!0&&m.side===J9&&m.forceSinglePass===!1)m.side=f8,m.needsUpdate=!0,k.renderBufferDirect(s,l,i,m,B,N0),m.side=u9,m.needsUpdate=!0,k.renderBufferDirect(s,l,i,m,B,N0),m.side=J9;else k.renderBufferDirect(s,l,i,m,B,N0);B.onAfterRender(k,l,s,i,m,N0)}function E7(B,l,s){if(l.isScene!==!0)l=r;let i=$0.get(B),m=O.state.lights,N0=O.state.shadowsArray,L0=m.state.version,T0=x.getParameters(B,m.state,N0,l,s),P0=x.getProgramCacheKey(T0),m0=i.programs;if(i.environment=B.isMeshStandardMaterial?l.environment:null,i.fog=l.fog,i.envMap=(B.isMeshStandardMaterial?C0:k0).get(B.envMap||i.environment),i.envMapRotation=i.environment!==null&&B.envMap===null?l.environmentRotation:B.envMapRotation,m0===void 0)B.addEventListener("dispose",E0),m0=new Map,i.programs=m0;let c0=m0.get(P0);if(c0!==void 0){if(i.currentProgram===c0&&i.lightsStateVersion===L0)return MW(B,T0),c0}else T0.uniforms=x.getUniforms(B),B.onBeforeCompile(T0,k),c0=x.acquireProgram(T0,P0),m0.set(P0,c0),i.uniforms=T0.uniforms;let f0=i.uniforms;if(!B.isShaderMaterial&&!B.isRawShaderMaterial||B.clipping===!0)f0.clippingPlanes=z0.uniform;if(MW(B,T0),i.needsLights=tH(B),i.lightsStateVersion=L0,i.needsLights)f0.ambientLightColor.value=m.state.ambient,f0.lightProbe.value=m.state.probe,f0.directionalLights.value=m.state.directional,f0.directionalLightShadows.value=m.state.directionalShadow,f0.spotLights.value=m.state.spot,f0.spotLightShadows.value=m.state.spotShadow,f0.rectAreaLights.value=m.state.rectArea,f0.ltc_1.value=m.state.rectAreaLTC1,f0.ltc_2.value=m.state.rectAreaLTC2,f0.pointLights.value=m.state.point,f0.pointLightShadows.value=m.state.pointShadow,f0.hemisphereLights.value=m.state.hemi,f0.directionalShadowMap.value=m.state.directionalShadowMap,f0.directionalShadowMatrix.value=m.state.directionalShadowMatrix,f0.spotShadowMap.value=m.state.spotShadowMap,f0.spotLightMatrix.value=m.state.spotLightMatrix,f0.spotLightMap.value=m.state.spotLightMap,f0.pointShadowMap.value=m.state.pointShadowMap,f0.pointShadowMatrix.value=m.state.pointShadowMatrix;return i.currentProgram=c0,i.uniformsList=null,c0}function RW(B){if(B.uniformsList===null){let l=B.currentProgram.getUniforms();B.uniformsList=t6.seqWithValue(l.seq,B.uniforms)}return B.uniformsList}function MW(B,l){let s=$0.get(B);s.outputColorSpace=l.outputColorSpace,s.batching=l.batching,s.batchingColor=l.batchingColor,s.instancing=l.instancing,s.instancingColor=l.instancingColor,s.instancingMorph=l.instancingMorph,s.skinning=l.skinning,s.morphTargets=l.morphTargets,s.morphNormals=l.morphNormals,s.morphColors=l.morphColors,s.morphTargetsCount=l.morphTargetsCount,s.numClippingPlanes=l.numClippingPlanes,s.numIntersection=l.numClipIntersection,s.vertexAlphas=l.vertexAlphas,s.vertexTangents=l.vertexTangents,s.toneMapping=l.toneMapping}function aH(B,l,s,i,m){if(l.isScene!==!0)l=r;e.resetTextureUnits();let N0=l.fog,L0=i.isMeshStandardMaterial?l.environment:null,T0=w===null?k.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:h8,P0=(i.isMeshStandardMaterial?C0:k0).get(i.envMap||L0),m0=i.vertexColors===!0&&!!s.attributes.color&&s.attributes.color.itemSize===4,c0=!!s.attributes.tangent&&(!!i.normalMap||i.anisotropy>0),f0=!!s.morphAttributes.position,t0=!!s.morphAttributes.normal,X8=!!s.morphAttributes.color,L8=T9;if(i.toneMapped){if(w===null||w.isXRRenderTarget===!0)L8=k.toneMapping}let q8=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,U8=q8!==void 0?q8.length:0,x0=$0.get(i),F8=O.state.lights;if(u0===!0){if(a===!0||B!==V){let v8=B===V&&i.id===b;z0.setState(i,B,v8)}}let Q8=!1;if(i.version===x0.__version){if(x0.needsLights&&x0.lightsStateVersion!==F8.state.version)Q8=!0;else if(x0.outputColorSpace!==T0)Q8=!0;else if(m.isBatchedMesh&&x0.batching===!1)Q8=!0;else if(!m.isBatchedMesh&&x0.batching===!0)Q8=!0;else if(m.isBatchedMesh&&x0.batchingColor===!0&&m.colorTexture===null)Q8=!0;else if(m.isBatchedMesh&&x0.batchingColor===!1&&m.colorTexture!==null)Q8=!0;else if(m.isInstancedMesh&&x0.instancing===!1)Q8=!0;else if(!m.isInstancedMesh&&x0.instancing===!0)Q8=!0;else if(m.isSkinnedMesh&&x0.skinning===!1)Q8=!0;else if(!m.isSkinnedMesh&&x0.skinning===!0)Q8=!0;else if(m.isInstancedMesh&&x0.instancingColor===!0&&m.instanceColor===null)Q8=!0;else if(m.isInstancedMesh&&x0.instancingColor===!1&&m.instanceColor!==null)Q8=!0;else if(m.isInstancedMesh&&x0.instancingMorph===!0&&m.morphTexture===null)Q8=!0;else if(m.isInstancedMesh&&x0.instancingMorph===!1&&m.morphTexture!==null)Q8=!0;else if(x0.envMap!==P0)Q8=!0;else if(i.fog===!0&&x0.fog!==N0)Q8=!0;else if(x0.numClippingPlanes!==void 0&&(x0.numClippingPlanes!==z0.numPlanes||x0.numIntersection!==z0.numIntersection))Q8=!0;else if(x0.vertexAlphas!==m0)Q8=!0;else if(x0.vertexTangents!==c0)Q8=!0;else if(x0.morphTargets!==f0)Q8=!0;else if(x0.morphNormals!==t0)Q8=!0;else if(x0.morphColors!==X8)Q8=!0;else if(x0.toneMapping!==L8)Q8=!0;else if(x0.morphTargetsCount!==U8)Q8=!0}else Q8=!0,x0.__version=i.version;let d8=x0.currentProgram;if(Q8===!0)d8=E7(i,l,m);let PJ=!1,u8=!1,R6=!1,R8=d8.getUniforms(),a8=x0.uniforms;if(p.useProgram(d8.program))PJ=!0,u8=!0,R6=!0;if(i.id!==b)b=i.id,u8=!0;if(PJ||V!==B){if(p.buffers.depth.getReversed()&&B.reversedDepth!==!0)B._reversedDepth=!0,B.updateProjectionMatrix();R8.setValue(A,"projectionMatrix",B.projectionMatrix),R8.setValue(A,"viewMatrix",B.matrixWorldInverse);let g8=R8.map.cameraPosition;if(g8!==void 0)g8.setValue(A,U0.setFromMatrixPosition(B.matrixWorld));if(g.logarithmicDepthBuffer)R8.setValue(A,"logDepthBufFC",2/(Math.log(B.far+1)/Math.LN2));if(i.isMeshPhongMaterial||i.isMeshToonMaterial||i.isMeshLambertMaterial||i.isMeshBasicMaterial||i.isMeshStandardMaterial||i.isShaderMaterial)R8.setValue(A,"isOrthographic",B.isOrthographicCamera===!0);if(V!==B)V=B,u8=!0,R6=!0}if(m.isSkinnedMesh){R8.setOptional(A,m,"bindMatrix"),R8.setOptional(A,m,"bindMatrixInverse");let v8=m.skeleton;if(v8){if(v8.boneTexture===null)v8.computeBoneTexture();R8.setValue(A,"boneTexture",v8.boneTexture,e)}}if(m.isBatchedMesh){if(R8.setOptional(A,m,"batchingTexture"),R8.setValue(A,"batchingTexture",m._matricesTexture,e),R8.setOptional(A,m,"batchingIdTexture"),R8.setValue(A,"batchingIdTexture",m._indirectTexture,e),R8.setOptional(A,m,"batchingColorTexture"),m._colorsTexture!==null)R8.setValue(A,"batchingColorTexture",m._colorsTexture,e)}let r8=s.morphAttributes;if(r8.position!==void 0||r8.normal!==void 0||r8.color!==void 0)p0.update(m,s,d8);if(u8||x0.receiveShadow!==m.receiveShadow)x0.receiveShadow=m.receiveShadow,R8.setValue(A,"receiveShadow",m.receiveShadow);if(i.isMeshGouraudMaterial&&i.envMap!==null)a8.envMap.value=P0,a8.flipEnvMap.value=P0.isCubeTexture&&P0.isRenderTargetTexture===!1?-1:1;if(i.isMeshStandardMaterial&&i.envMap===null&&l.environment!==null)a8.envMapIntensity.value=l.environmentIntensity;if(u8){if(R8.setValue(A,"toneMappingExposure",k.toneMappingExposure),x0.needsLights)rH(a8,R6);if(N0&&i.fog===!0)Q0.refreshFogUniforms(a8,N0);Q0.refreshMaterialUniforms(a8,i,n,c,O.state.transmissionRenderTarget[B.id]),t6.upload(A,RW(x0),a8,e)}if(i.isShaderMaterial&&i.uniformsNeedUpdate===!0)t6.upload(A,RW(x0),a8,e),i.uniformsNeedUpdate=!1;if(i.isSpriteMaterial)R8.setValue(A,"center",m.center);if(R8.setValue(A,"modelViewMatrix",m.modelViewMatrix),R8.setValue(A,"normalMatrix",m.normalMatrix),R8.setValue(A,"modelMatrix",m.matrixWorld),i.isShaderMaterial||i.isRawShaderMaterial){let v8=i.uniformsGroups;for(let g8=0,mQ=v8.length;g8<mQ;g8++){let WJ=v8[g8];B0.update(WJ,d8),B0.bind(WJ,d8)}}return d8}function rH(B,l){B.ambientLightColor.needsUpdate=l,B.lightProbe.needsUpdate=l,B.directionalLights.needsUpdate=l,B.directionalLightShadows.needsUpdate=l,B.pointLights.needsUpdate=l,B.pointLightShadows.needsUpdate=l,B.spotLights.needsUpdate=l,B.spotLightShadows.needsUpdate=l,B.rectAreaLights.needsUpdate=l,B.hemisphereLights.needsUpdate=l}function tH(B){return B.isMeshLambertMaterial||B.isMeshToonMaterial||B.isMeshPhongMaterial||B.isMeshStandardMaterial||B.isShadowMaterial||B.isShaderMaterial&&B.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return I},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(B,l,s){let i=$0.get(B);if(i.__autoAllocateDepthBuffer=B.resolveDepthBuffer===!1,i.__autoAllocateDepthBuffer===!1)i.__useRenderToTexture=!1;$0.get(B.texture).__webglTexture=l,$0.get(B.depthTexture).__webglTexture=i.__autoAllocateDepthBuffer?void 0:s,i.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(B,l){let s=$0.get(B);s.__webglFramebuffer=l,s.__useDefaultFramebuffer=l===void 0};let eH=A.createFramebuffer();this.setRenderTarget=function(B,l=0,s=0){w=B,S=l,I=s;let i=!0,m=null,N0=!1,L0=!1;if(B){let P0=$0.get(B);if(P0.__useDefaultFramebuffer!==void 0)p.bindFramebuffer(A.FRAMEBUFFER,null),i=!1;else if(P0.__webglFramebuffer===void 0)e.setupRenderTarget(B);else if(P0.__hasExternalTextures)e.rebindTextures(B,$0.get(B.texture).__webglTexture,$0.get(B.depthTexture).__webglTexture);else if(B.depthBuffer){let f0=B.depthTexture;if(P0.__boundDepthTexture!==f0){if(f0!==null&&$0.has(f0)&&(B.width!==f0.image.width||B.height!==f0.image.height))throw Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");e.setupDepthRenderbuffer(B)}}let m0=B.texture;if(m0.isData3DTexture||m0.isDataArrayTexture||m0.isCompressedArrayTexture)L0=!0;let c0=$0.get(B).__webglFramebuffer;if(B.isWebGLCubeRenderTarget){if(Array.isArray(c0[l]))m=c0[l][s];else m=c0[l];N0=!0}else if(B.samples>0&&e.useMultisampledRTT(B)===!1)m=$0.get(B).__webglMultisampledFramebuffer;else if(Array.isArray(c0))m=c0[s];else m=c0;L.copy(B.viewport),_.copy(B.scissor),f=B.scissorTest}else L.copy(X0).multiplyScalar(n).floor(),_.copy(_0).multiplyScalar(n).floor(),f=S0;if(s!==0)m=eH;if(p.bindFramebuffer(A.FRAMEBUFFER,m)&&i)p.drawBuffers(B,m);if(p.viewport(L),p.scissor(_),p.setScissorTest(f),N0){let P0=$0.get(B.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+l,P0.__webglTexture,s)}else if(L0){let P0=l;for(let m0=0;m0<B.textures.length;m0++){let c0=$0.get(B.textures[m0]);A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0+m0,c0.__webglTexture,s,P0)}}else if(B!==null&&s!==0){let P0=$0.get(B.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,P0.__webglTexture,s)}b=-1},this.readRenderTargetPixels=function(B,l,s,i,m,N0,L0,T0=0){if(!(B&&B.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let P0=$0.get(B).__webglFramebuffer;if(B.isWebGLCubeRenderTarget&&L0!==void 0)P0=P0[L0];if(P0){p.bindFramebuffer(A.FRAMEBUFFER,P0);try{let m0=B.textures[T0],c0=m0.format,f0=m0.type;if(!g.textureFormatReadable(c0)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!g.textureTypeReadable(f0)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(l>=0&&l<=B.width-i&&(s>=0&&s<=B.height-m)){if(B.textures.length>1)A.readBuffer(A.COLOR_ATTACHMENT0+T0);A.readPixels(l,s,i,m,v0.convert(c0),v0.convert(f0),N0)}}finally{let m0=w!==null?$0.get(w).__webglFramebuffer:null;p.bindFramebuffer(A.FRAMEBUFFER,m0)}}},this.readRenderTargetPixelsAsync=async function(B,l,s,i,m,N0,L0,T0=0){if(!(B&&B.isWebGLRenderTarget))throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let P0=$0.get(B).__webglFramebuffer;if(B.isWebGLCubeRenderTarget&&L0!==void 0)P0=P0[L0];if(P0)if(l>=0&&l<=B.width-i&&(s>=0&&s<=B.height-m)){p.bindFramebuffer(A.FRAMEBUFFER,P0);let m0=B.textures[T0],c0=m0.format,f0=m0.type;if(!g.textureFormatReadable(c0))throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!g.textureTypeReadable(f0))throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let t0=A.createBuffer();if(A.bindBuffer(A.PIXEL_PACK_BUFFER,t0),A.bufferData(A.PIXEL_PACK_BUFFER,N0.byteLength,A.STREAM_READ),B.textures.length>1)A.readBuffer(A.COLOR_ATTACHMENT0+T0);A.readPixels(l,s,i,m,v0.convert(c0),v0.convert(f0),0);let X8=w!==null?$0.get(w).__webglFramebuffer:null;p.bindFramebuffer(A.FRAMEBUFFER,X8);let L8=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await YX(A,L8,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,t0),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,N0),A.deleteBuffer(t0),A.deleteSync(L8),N0}else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(B,l=null,s=0){let i=Math.pow(2,-s),m=Math.floor(B.image.width*i),N0=Math.floor(B.image.height*i),L0=l!==null?l.x:0,T0=l!==null?l.y:0;e.setTexture2D(B,0),A.copyTexSubImage2D(A.TEXTURE_2D,s,0,0,L0,T0,m,N0),p.unbindTexture()};let JU=A.createFramebuffer(),QU=A.createFramebuffer();if(this.copyTextureToTexture=function(B,l,s=null,i=null,m=0,N0=null){if(N0===null)if(m!==0)uJ("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),N0=m,m=0;else N0=0;let L0,T0,P0,m0,c0,f0,t0,X8,L8,q8=B.isCompressedTexture?B.mipmaps[N0]:B.image;if(s!==null)L0=s.max.x-s.min.x,T0=s.max.y-s.min.y,P0=s.isBox3?s.max.z-s.min.z:1,m0=s.min.x,c0=s.min.y,f0=s.isBox3?s.min.z:0;else{let r8=Math.pow(2,-m);if(L0=Math.floor(q8.width*r8),T0=Math.floor(q8.height*r8),B.isDataArrayTexture)P0=q8.depth;else if(B.isData3DTexture)P0=Math.floor(q8.depth*r8);else P0=1;m0=0,c0=0,f0=0}if(i!==null)t0=i.x,X8=i.y,L8=i.z;else t0=0,X8=0,L8=0;let U8=v0.convert(l.format),x0=v0.convert(l.type),F8;if(l.isData3DTexture)e.setTexture3D(l,0),F8=A.TEXTURE_3D;else if(l.isDataArrayTexture||l.isCompressedArrayTexture)e.setTexture2DArray(l,0),F8=A.TEXTURE_2D_ARRAY;else e.setTexture2D(l,0),F8=A.TEXTURE_2D;A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,l.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,l.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,l.unpackAlignment);let Q8=A.getParameter(A.UNPACK_ROW_LENGTH),d8=A.getParameter(A.UNPACK_IMAGE_HEIGHT),PJ=A.getParameter(A.UNPACK_SKIP_PIXELS),u8=A.getParameter(A.UNPACK_SKIP_ROWS),R6=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,q8.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,q8.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,m0),A.pixelStorei(A.UNPACK_SKIP_ROWS,c0),A.pixelStorei(A.UNPACK_SKIP_IMAGES,f0);let R8=B.isDataArrayTexture||B.isData3DTexture,a8=l.isDataArrayTexture||l.isData3DTexture;if(B.isDepthTexture){let r8=$0.get(B),v8=$0.get(l),g8=$0.get(r8.__renderTarget),mQ=$0.get(v8.__renderTarget);p.bindFramebuffer(A.READ_FRAMEBUFFER,g8.__webglFramebuffer),p.bindFramebuffer(A.DRAW_FRAMEBUFFER,mQ.__webglFramebuffer);for(let WJ=0;WJ<P0;WJ++){if(R8)A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,$0.get(B).__webglTexture,m,f0+WJ),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,$0.get(l).__webglTexture,N0,L8+WJ);A.blitFramebuffer(m0,c0,L0,T0,t0,X8,L0,T0,A.DEPTH_BUFFER_BIT,A.NEAREST)}p.bindFramebuffer(A.READ_FRAMEBUFFER,null),p.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(m!==0||B.isRenderTargetTexture||$0.has(B)){let r8=$0.get(B),v8=$0.get(l);p.bindFramebuffer(A.READ_FRAMEBUFFER,JU),p.bindFramebuffer(A.DRAW_FRAMEBUFFER,QU);for(let g8=0;g8<P0;g8++){if(R8)A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,r8.__webglTexture,m,f0+g8);else A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,r8.__webglTexture,m);if(a8)A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,v8.__webglTexture,N0,L8+g8);else A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,v8.__webglTexture,N0);if(m!==0)A.blitFramebuffer(m0,c0,L0,T0,t0,X8,L0,T0,A.COLOR_BUFFER_BIT,A.NEAREST);else if(a8)A.copyTexSubImage3D(F8,N0,t0,X8,L8+g8,m0,c0,L0,T0);else A.copyTexSubImage2D(F8,N0,t0,X8,m0,c0,L0,T0)}p.bindFramebuffer(A.READ_FRAMEBUFFER,null),p.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(a8)if(B.isDataTexture||B.isData3DTexture)A.texSubImage3D(F8,N0,t0,X8,L8,L0,T0,P0,U8,x0,q8.data);else if(l.isCompressedArrayTexture)A.compressedTexSubImage3D(F8,N0,t0,X8,L8,L0,T0,P0,U8,q8.data);else A.texSubImage3D(F8,N0,t0,X8,L8,L0,T0,P0,U8,x0,q8);else if(B.isDataTexture)A.texSubImage2D(A.TEXTURE_2D,N0,t0,X8,L0,T0,U8,x0,q8.data);else if(B.isCompressedTexture)A.compressedTexSubImage2D(A.TEXTURE_2D,N0,t0,X8,q8.width,q8.height,U8,q8.data);else A.texSubImage2D(A.TEXTURE_2D,N0,t0,X8,L0,T0,U8,x0,q8);if(A.pixelStorei(A.UNPACK_ROW_LENGTH,Q8),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,d8),A.pixelStorei(A.UNPACK_SKIP_PIXELS,PJ),A.pixelStorei(A.UNPACK_SKIP_ROWS,u8),A.pixelStorei(A.UNPACK_SKIP_IMAGES,R6),N0===0&&l.generateMipmaps)A.generateMipmap(F8);p.unbindTexture()},this.initRenderTarget=function(B){if($0.get(B).__webglFramebuffer===void 0)e.setupRenderTarget(B)},this.initTexture=function(B){if(B.isCubeTexture)e.setTextureCube(B,0);else if(B.isData3DTexture)e.setTexture3D(B,0);else if(B.isDataArrayTexture||B.isCompressedArrayTexture)e.setTexture2DArray(B,0);else e.setTexture2D(B,0);p.unbindTexture()},this.resetState=function(){S=0,I=0,w=null,p.reset(),b0.reset()},typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return OZ}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(J){this._outputColorSpace=J;let Q=this.getContext();Q.drawingBufferColorSpace=e0._getDrawingBufferColorSpace(J),Q.unpackColorSpace=e0._getUnpackColorSpace()}}function Q7(J){let Q=null,$=null,Z=!1,W=()=>{if($)J.install(null);$?.dispose(),$=null};return{set(Y){if(Z)return;if(Y?.id===Q?.source.id&&Y?.url===Q?.source.url)return;if(Q?.controller.abort(),Q=null,W(),!Y)return;let X={source:Y,controller:new AbortController};Q=X,J.load(Y,X.controller.signal).then((H)=>{if(Z||Q!==X){H.dispose();return}try{J.install(H),$=H}catch(U){J.install(null),H.dispose(),Q=null,J.onError?.(U)}},(H)=>{if(!Z&&Q===X)Q=null,J.onError?.(H)})},dispose(){if(Z)return;Z=!0,Q?.controller.abort(),Q=null,W()}}}function rZ(J,Q){if(Q===GZ)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),J;if(Q===tJ||Q===g6){let $=J.getIndex();if($===null){let X=[],H=J.getAttribute("position");if(H!==void 0){for(let U=0;U<H.count;U++)X.push(U);J.setIndex(X),$=J.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),J}let Z=$.count-2,W=[];if(Q===tJ)for(let X=1;X<=Z;X++)W.push($.getX(0)),W.push($.getX(X)),W.push($.getX(X+1));else for(let X=0;X<Z;X++)if(X%2===0)W.push($.getX(X)),W.push($.getX(X+1)),W.push($.getX(X+2));else W.push($.getX(X+2)),W.push($.getX(X+1)),W.push($.getX(X));if(W.length/3!==Z)console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let Y=J.clone();return Y.setIndex(W),Y.clearGroups(),Y}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",Q),J}class ZW extends h9{constructor(J){super(J);this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(Q){return new UH(Q)}),this.register(function(Q){return new KH(Q)}),this.register(function(Q){return new kH(Q)}),this.register(function(Q){return new DH(Q)}),this.register(function(Q){return new LH(Q)}),this.register(function(Q){return new EH(Q)}),this.register(function(Q){return new NH(Q)}),this.register(function(Q){return new qH(Q)}),this.register(function(Q){return new OH(Q)}),this.register(function(Q){return new HH(Q)}),this.register(function(Q){return new FH(Q)}),this.register(function(Q){return new GH(Q)}),this.register(function(Q){return new MH(Q)}),this.register(function(Q){return new RH(Q)}),this.register(function(Q){return new YH(Q)}),this.register(function(Q){return new zH(Q)}),this.register(function(Q){return new VH(Q)})}load(J,Q,$,Z){let W=this,Y;if(this.resourcePath!=="")Y=this.resourcePath;else if(this.path!==""){let U=JJ.extractUrlBase(J);Y=JJ.resolveURL(U,this.path)}else Y=JJ.extractUrlBase(J);this.manager.itemStart(J);let X=function(U){if(Z)Z(U);else console.error(U);W.manager.itemError(J),W.manager.itemEnd(J)},H=new a6(this.manager);H.setPath(this.path),H.setResponseType("arraybuffer"),H.setRequestHeader(this.requestHeader),H.setWithCredentials(this.withCredentials),H.load(J,function(U){try{W.parse(U,Y,function(K){Q(K),W.manager.itemEnd(J)},X)}catch(K){X(K)}},$,X)}setDRACOLoader(J){return this.dracoLoader=J,this}setKTX2Loader(J){return this.ktx2Loader=J,this}setMeshoptDecoder(J){return this.meshoptDecoder=J,this}register(J){if(this.pluginCallbacks.indexOf(J)===-1)this.pluginCallbacks.push(J);return this}unregister(J){if(this.pluginCallbacks.indexOf(J)!==-1)this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(J),1);return this}parse(J,Q,$,Z){let W,Y={},X={},H=new TextDecoder;if(typeof J==="string")W=JSON.parse(J);else if(J instanceof ArrayBuffer)if(H.decode(new Uint8Array(J,0,4))===BH){try{Y[r0.KHR_BINARY_GLTF]=new CH(J)}catch(G){if(Z)Z(G);return}W=JSON.parse(Y[r0.KHR_BINARY_GLTF].content)}else W=JSON.parse(H.decode(J));else W=J;if(W.asset===void 0||W.asset.version[0]<2){if(Z)Z(Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let U=new TH(W,{path:Q||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});U.fileLoader.setRequestHeader(this.requestHeader);for(let K=0;K<this.pluginCallbacks.length;K++){let G=this.pluginCallbacks[K](U);if(!G.name)console.error("THREE.GLTFLoader: Invalid plugin found: missing name");X[G.name]=G,Y[G.name]=!0}if(W.extensionsUsed)for(let K=0;K<W.extensionsUsed.length;++K){let G=W.extensionsUsed[K],E=W.extensionsRequired||[];switch(G){case r0.KHR_MATERIALS_UNLIT:Y[G]=new XH;break;case r0.KHR_DRACO_MESH_COMPRESSION:Y[G]=new _H(W,this.dracoLoader);break;case r0.KHR_TEXTURE_TRANSFORM:Y[G]=new IH;break;case r0.KHR_MESH_QUANTIZATION:Y[G]=new PH;break;default:if(E.indexOf(G)>=0&&X[G]===void 0)console.warn('THREE.GLTFLoader: Unknown extension "'+G+'".')}}U.setExtensions(Y),U.setPlugins(X),U.parse($,Z)}parseAsync(J,Q){let $=this;return new Promise(function(Z,W){$.parse(J,Q,Z,W)})}}function $N(){let J={};return{get:function(Q){return J[Q]},add:function(Q,$){J[Q]=$},remove:function(Q){delete J[Q]},removeAll:function(){J={}}}}var r0={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class YH{constructor(J){this.parser=J,this.name=r0.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let J=this.parser,Q=this.parser.json.nodes||[];for(let $=0,Z=Q.length;$<Z;$++){let W=Q[$];if(W.extensions&&W.extensions[this.name]&&W.extensions[this.name].light!==void 0)J._addNodeRef(this.cache,W.extensions[this.name].light)}}_loadLight(J){let Q=this.parser,$="light:"+J,Z=Q.cache.get($);if(Z)return Z;let W=Q.json,H=((W.extensions&&W.extensions[this.name]||{}).lights||[])[J],U,K=new d0(16777215);if(H.color!==void 0)K.setRGB(H.color[0],H.color[1],H.color[2],h8);let G=H.range!==void 0?H.range:0;switch(H.type){case"directional":U=new K9(K),U.target.position.set(0,0,-1),U.add(U.target);break;case"point":U=new W6(K),U.distance=G;break;case"spot":U=new PQ(K),U.distance=G,H.spot=H.spot||{},H.spot.innerConeAngle=H.spot.innerConeAngle!==void 0?H.spot.innerConeAngle:0,H.spot.outerConeAngle=H.spot.outerConeAngle!==void 0?H.spot.outerConeAngle:Math.PI/4,U.angle=H.spot.outerConeAngle,U.penumbra=1-H.spot.innerConeAngle/H.spot.outerConeAngle,U.target.position.set(0,0,-1),U.add(U.target);break;default:throw Error("THREE.GLTFLoader: Unexpected light type: "+H.type)}if(U.position.set(0,0,0),D9(U,H),H.intensity!==void 0)U.intensity=H.intensity;return U.name=Q.createUniqueName(H.name||"light_"+J),Z=Promise.resolve(U),Q.cache.add($,Z),Z}getDependency(J,Q){if(J!=="light")return;return this._loadLight(Q)}createNodeAttachment(J){let Q=this,$=this.parser,W=$.json.nodes[J],X=(W.extensions&&W.extensions[this.name]||{}).light;if(X===void 0)return null;return this._loadLight(X).then(function(H){return $._getNodeRef(Q.cache,X,H)})}}class XH{constructor(){this.name=r0.KHR_MATERIALS_UNLIT}getMaterialType(){return D8}extendParams(J,Q,$){let Z=[];J.color=new d0(1,1,1),J.opacity=1;let W=Q.pbrMetallicRoughness;if(W){if(Array.isArray(W.baseColorFactor)){let Y=W.baseColorFactor;J.color.setRGB(Y[0],Y[1],Y[2],h8),J.opacity=Y[3]}if(W.baseColorTexture!==void 0)Z.push($.assignTexture(J,"map",W.baseColorTexture,l8))}return Promise.all(Z)}}class HH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(J,Q){let Z=this.parser.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=Z.extensions[this.name].emissiveStrength;if(W!==void 0)Q.emissiveIntensity=W;return Promise.resolve()}}class UH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_CLEARCOAT}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Y.clearcoatFactor!==void 0)Q.clearcoat=Y.clearcoatFactor;if(Y.clearcoatTexture!==void 0)W.push($.assignTexture(Q,"clearcoatMap",Y.clearcoatTexture));if(Y.clearcoatRoughnessFactor!==void 0)Q.clearcoatRoughness=Y.clearcoatRoughnessFactor;if(Y.clearcoatRoughnessTexture!==void 0)W.push($.assignTexture(Q,"clearcoatRoughnessMap",Y.clearcoatRoughnessTexture));if(Y.clearcoatNormalTexture!==void 0){if(W.push($.assignTexture(Q,"clearcoatNormalMap",Y.clearcoatNormalTexture)),Y.clearcoatNormalTexture.scale!==void 0){let X=Y.clearcoatNormalTexture.scale;Q.clearcoatNormalScale=new K0(X,X)}}return Promise.all(W)}}class KH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_DISPERSION}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let Z=this.parser.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=Z.extensions[this.name];return Q.dispersion=W.dispersion!==void 0?W.dispersion:0,Promise.resolve()}}class GH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_IRIDESCENCE}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Y.iridescenceFactor!==void 0)Q.iridescence=Y.iridescenceFactor;if(Y.iridescenceTexture!==void 0)W.push($.assignTexture(Q,"iridescenceMap",Y.iridescenceTexture));if(Y.iridescenceIor!==void 0)Q.iridescenceIOR=Y.iridescenceIor;if(Q.iridescenceThicknessRange===void 0)Q.iridescenceThicknessRange=[100,400];if(Y.iridescenceThicknessMinimum!==void 0)Q.iridescenceThicknessRange[0]=Y.iridescenceThicknessMinimum;if(Y.iridescenceThicknessMaximum!==void 0)Q.iridescenceThicknessRange[1]=Y.iridescenceThicknessMaximum;if(Y.iridescenceThicknessTexture!==void 0)W.push($.assignTexture(Q,"iridescenceThicknessMap",Y.iridescenceThicknessTexture));return Promise.all(W)}}class EH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_SHEEN}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[];Q.sheenColor=new d0(0,0,0),Q.sheenRoughness=0,Q.sheen=1;let Y=Z.extensions[this.name];if(Y.sheenColorFactor!==void 0){let X=Y.sheenColorFactor;Q.sheenColor.setRGB(X[0],X[1],X[2],h8)}if(Y.sheenRoughnessFactor!==void 0)Q.sheenRoughness=Y.sheenRoughnessFactor;if(Y.sheenColorTexture!==void 0)W.push($.assignTexture(Q,"sheenColorMap",Y.sheenColorTexture,l8));if(Y.sheenRoughnessTexture!==void 0)W.push($.assignTexture(Q,"sheenRoughnessMap",Y.sheenRoughnessTexture));return Promise.all(W)}}class NH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_TRANSMISSION}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Y.transmissionFactor!==void 0)Q.transmission=Y.transmissionFactor;if(Y.transmissionTexture!==void 0)W.push($.assignTexture(Q,"transmissionMap",Y.transmissionTexture));return Promise.all(W)}}class qH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_VOLUME}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Q.thickness=Y.thicknessFactor!==void 0?Y.thicknessFactor:0,Y.thicknessTexture!==void 0)W.push($.assignTexture(Q,"thicknessMap",Y.thicknessTexture));Q.attenuationDistance=Y.attenuationDistance||1/0;let X=Y.attenuationColor||[1,1,1];return Q.attenuationColor=new d0().setRGB(X[0],X[1],X[2],h8),Promise.all(W)}}class OH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_IOR}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let Z=this.parser.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=Z.extensions[this.name];return Q.ior=W.ior!==void 0?W.ior:1.5,Promise.resolve()}}class FH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_SPECULAR}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Q.specularIntensity=Y.specularFactor!==void 0?Y.specularFactor:1,Y.specularTexture!==void 0)W.push($.assignTexture(Q,"specularIntensityMap",Y.specularTexture));let X=Y.specularColorFactor||[1,1,1];if(Q.specularColor=new d0().setRGB(X[0],X[1],X[2],h8),Y.specularColorTexture!==void 0)W.push($.assignTexture(Q,"specularColorMap",Y.specularColorTexture,l8));return Promise.all(W)}}class RH{constructor(J){this.parser=J,this.name=r0.EXT_MATERIALS_BUMP}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Q.bumpScale=Y.bumpFactor!==void 0?Y.bumpFactor:1,Y.bumpTexture!==void 0)W.push($.assignTexture(Q,"bumpMap",Y.bumpTexture));return Promise.all(W)}}class MH{constructor(J){this.parser=J,this.name=r0.KHR_MATERIALS_ANISOTROPY}getMaterialType(J){let $=this.parser.json.materials[J];if(!$.extensions||!$.extensions[this.name])return null;return B8}extendMaterialParams(J,Q){let $=this.parser,Z=$.json.materials[J];if(!Z.extensions||!Z.extensions[this.name])return Promise.resolve();let W=[],Y=Z.extensions[this.name];if(Y.anisotropyStrength!==void 0)Q.anisotropy=Y.anisotropyStrength;if(Y.anisotropyRotation!==void 0)Q.anisotropyRotation=Y.anisotropyRotation;if(Y.anisotropyTexture!==void 0)W.push($.assignTexture(Q,"anisotropyMap",Y.anisotropyTexture));return Promise.all(W)}}class kH{constructor(J){this.parser=J,this.name=r0.KHR_TEXTURE_BASISU}loadTexture(J){let Q=this.parser,$=Q.json,Z=$.textures[J];if(!Z.extensions||!Z.extensions[this.name])return null;let W=Z.extensions[this.name],Y=Q.options.ktx2Loader;if(!Y)if($.extensionsRequired&&$.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");else return null;return Q.loadTextureImage(J,W.source,Y)}}class DH{constructor(J){this.parser=J,this.name=r0.EXT_TEXTURE_WEBP}loadTexture(J){let Q=this.name,$=this.parser,Z=$.json,W=Z.textures[J];if(!W.extensions||!W.extensions[Q])return null;let Y=W.extensions[Q],X=Z.images[Y.source],H=$.textureLoader;if(X.uri){let U=$.options.manager.getHandler(X.uri);if(U!==null)H=U}return $.loadTextureImage(J,Y.source,H)}}class LH{constructor(J){this.parser=J,this.name=r0.EXT_TEXTURE_AVIF}loadTexture(J){let Q=this.name,$=this.parser,Z=$.json,W=Z.textures[J];if(!W.extensions||!W.extensions[Q])return null;let Y=W.extensions[Q],X=Z.images[Y.source],H=$.textureLoader;if(X.uri){let U=$.options.manager.getHandler(X.uri);if(U!==null)H=U}return $.loadTextureImage(J,Y.source,H)}}class zH{constructor(J){this.name=r0.EXT_MESHOPT_COMPRESSION,this.parser=J}loadBufferView(J){let Q=this.parser.json,$=Q.bufferViews[J];if($.extensions&&$.extensions[this.name]){let Z=$.extensions[this.name],W=this.parser.getDependency("buffer",Z.buffer),Y=this.parser.options.meshoptDecoder;if(!Y||!Y.supported)if(Q.extensionsRequired&&Q.extensionsRequired.indexOf(this.name)>=0)throw Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");else return null;return W.then(function(X){let H=Z.byteOffset||0,U=Z.byteLength||0,K=Z.count,G=Z.byteStride,E=new Uint8Array(X,H,U);if(Y.decodeGltfBufferAsync)return Y.decodeGltfBufferAsync(K,G,E,Z.mode,Z.filter).then(function(N){return N.buffer});else return Y.ready.then(function(){let N=new ArrayBuffer(K*G);return Y.decodeGltfBuffer(new Uint8Array(N),K,G,E,Z.mode,Z.filter),N})})}else return null}}class VH{constructor(J){this.name=r0.EXT_MESH_GPU_INSTANCING,this.parser=J}createNodeMesh(J){let Q=this.parser.json,$=Q.nodes[J];if(!$.extensions||!$.extensions[this.name]||$.mesh===void 0)return null;let Z=Q.meshes[$.mesh];for(let U of Z.primitives)if(U.mode!==W9.TRIANGLES&&U.mode!==W9.TRIANGLE_STRIP&&U.mode!==W9.TRIANGLE_FAN&&U.mode!==void 0)return null;let Y=$.extensions[this.name].attributes,X=[],H={};for(let U in Y)X.push(this.parser.getDependency("accessor",Y[U]).then((K)=>{return H[U]=K,H[U]}));if(X.length<1)return null;return X.push(this.parser.createNodeMesh(J)),Promise.all(X).then((U)=>{let K=U.pop(),G=K.isGroup?K.children:[K],E=U[0].count,N=[];for(let F of G){let M=new g0,R=new T,O=new J8,q=new T(1,1,1),C=new J6(F.geometry,F.material,E);for(let k=0;k<E;k++){if(H.TRANSLATION)R.fromBufferAttribute(H.TRANSLATION,k);if(H.ROTATION)O.fromBufferAttribute(H.ROTATION,k);if(H.SCALE)q.fromBufferAttribute(H.SCALE,k);C.setMatrixAt(k,M.compose(R,O,q))}for(let k in H)if(k==="_COLOR_0"){let z=H[k];C.instanceColor=new GJ(z.array,z.itemSize,z.normalized)}else if(k!=="TRANSLATION"&&k!=="ROTATION"&&k!=="SCALE")F.geometry.setAttribute(k,H[k]);G8.prototype.copy.call(C,F),this.parser.assignFinalMaterial(C),N.push(C)}if(K.isGroup)return K.clear(),K.add(...N),K;return N[0]})}}var BH="glTF",$7=12,QH={JSON:1313821514,BIN:5130562};class CH{constructor(J){this.name=r0.KHR_BINARY_GLTF,this.content=null,this.body=null;let Q=new DataView(J,0,$7),$=new TextDecoder;if(this.header={magic:$.decode(new Uint8Array(J.slice(0,4))),version:Q.getUint32(4,!0),length:Q.getUint32(8,!0)},this.header.magic!==BH)throw Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");else if(this.header.version<2)throw Error("THREE.GLTFLoader: Legacy binary file detected.");let Z=this.header.length-$7,W=new DataView(J,$7),Y=0;while(Y<Z){let X=W.getUint32(Y,!0);Y+=4;let H=W.getUint32(Y,!0);if(Y+=4,H===QH.JSON){let U=new Uint8Array(J,$7+Y,X);this.content=$.decode(U)}else if(H===QH.BIN){let U=$7+Y;this.body=J.slice(U,U+X)}Y+=X}if(this.content===null)throw Error("THREE.GLTFLoader: JSON content not found.")}}class _H{constructor(J,Q){if(!Q)throw Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=r0.KHR_DRACO_MESH_COMPRESSION,this.json=J,this.dracoLoader=Q,this.dracoLoader.preload()}decodePrimitive(J,Q){let $=this.json,Z=this.dracoLoader,W=J.extensions[this.name].bufferView,Y=J.extensions[this.name].attributes,X={},H={},U={};for(let K in Y){let G=QW[K]||K.toLowerCase();X[G]=Y[K]}for(let K in J.attributes){let G=QW[K]||K.toLowerCase();if(Y[K]!==void 0){let E=$.accessors[J.attributes[K]],N=G6[E.componentType];U[G]=N.name,H[G]=E.normalized===!0}}return Q.getDependency("bufferView",W).then(function(K){return new Promise(function(G,E){Z.decodeDracoFile(K,function(N){for(let F in N.attributes){let M=N.attributes[F],R=H[F];if(R!==void 0)M.normalized=R}G(N)},X,U,h8,E)})})}}class IH{constructor(){this.name=r0.KHR_TEXTURE_TRANSFORM}extendTexture(J,Q){if((Q.texCoord===void 0||Q.texCoord===J.channel)&&Q.offset===void 0&&Q.rotation===void 0&&Q.scale===void 0)return J;if(J=J.clone(),Q.texCoord!==void 0)J.channel=Q.texCoord;if(Q.offset!==void 0)J.offset.fromArray(Q.offset);if(Q.rotation!==void 0)J.rotation=Q.rotation;if(Q.scale!==void 0)J.repeat.fromArray(Q.scale);return J.needsUpdate=!0,J}}class PH{constructor(){this.name=r0.KHR_MESH_QUANTIZATION}}class WW extends r9{constructor(J,Q,$,Z){super(J,Q,$,Z)}copySampleValue_(J){let Q=this.resultBuffer,$=this.sampleValues,Z=this.valueSize,W=J*Z*3+Z;for(let Y=0;Y!==Z;Y++)Q[Y]=$[W+Y];return Q}interpolate_(J,Q,$,Z){let W=this.resultBuffer,Y=this.sampleValues,X=this.valueSize,H=X*2,U=X*3,K=Z-Q,G=($-Q)/K,E=G*G,N=E*G,F=J*U,M=F-U,R=-2*N+3*E,O=N-E,q=1-R,C=O-E+G;for(let k=0;k!==X;k++){let z=Y[M+k+X],S=Y[M+k+H]*K,I=Y[F+k+X],w=Y[F+k]*K;W[k]=q*z+C*S+R*I+O*w}return W}}var ZN=new J8;class wH extends WW{interpolate_(J,Q,$,Z){let W=super.interpolate_(J,Q,$,Z);return ZN.fromArray(W).normalize().toArray(W),W}}var W9={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},G6={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},$H={9728:A9,9729:j8,9984:e7,9985:iJ,9986:qJ,9987:S9},ZH={33071:r7,33648:t7,10497:oJ},tZ={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},QW={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},$J={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},WN={CUBICSPLINE:void 0,LINEAR:YQ,STEP:KZ},eZ={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function YN(J){if(J.DefaultMaterial===void 0)J.DefaultMaterial=new x8({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:u9});return J.DefaultMaterial}function VJ(J,Q,$){for(let Z in $.extensions)if(J[Z]===void 0)Q.userData.gltfExtensions=Q.userData.gltfExtensions||{},Q.userData.gltfExtensions[Z]=$.extensions[Z]}function D9(J,Q){if(Q.extras!==void 0)if(typeof Q.extras==="object")Object.assign(J.userData,Q.extras);else console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+Q.extras)}function XN(J,Q,$){let Z=!1,W=!1,Y=!1;for(let K=0,G=Q.length;K<G;K++){let E=Q[K];if(E.POSITION!==void 0)Z=!0;if(E.NORMAL!==void 0)W=!0;if(E.COLOR_0!==void 0)Y=!0;if(Z&&W&&Y)break}if(!Z&&!W&&!Y)return Promise.resolve(J);let X=[],H=[],U=[];for(let K=0,G=Q.length;K<G;K++){let E=Q[K];if(Z){let N=E.POSITION!==void 0?$.getDependency("accessor",E.POSITION):J.attributes.position;X.push(N)}if(W){let N=E.NORMAL!==void 0?$.getDependency("accessor",E.NORMAL):J.attributes.normal;H.push(N)}if(Y){let N=E.COLOR_0!==void 0?$.getDependency("accessor",E.COLOR_0):J.attributes.color;U.push(N)}}return Promise.all([Promise.all(X),Promise.all(H),Promise.all(U)]).then(function(K){let G=K[0],E=K[1],N=K[2];if(Z)J.morphAttributes.position=G;if(W)J.morphAttributes.normal=E;if(Y)J.morphAttributes.color=N;return J.morphTargetsRelative=!0,J})}function HN(J,Q){if(J.updateMorphTargets(),Q.weights!==void 0)for(let $=0,Z=Q.weights.length;$<Z;$++)J.morphTargetInfluences[$]=Q.weights[$];if(Q.extras&&Array.isArray(Q.extras.targetNames)){let $=Q.extras.targetNames;if(J.morphTargetInfluences.length===$.length){J.morphTargetDictionary={};for(let Z=0,W=$.length;Z<W;Z++)J.morphTargetDictionary[$[Z]]=Z}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function UN(J){let Q,$=J.extensions&&J.extensions[r0.KHR_DRACO_MESH_COMPRESSION];if($)Q="draco:"+$.bufferView+":"+$.indices+":"+JW($.attributes);else Q=J.indices+":"+JW(J.attributes)+":"+J.mode;if(J.targets!==void 0)for(let Z=0,W=J.targets.length;Z<W;Z++)Q+=":"+JW(J.targets[Z]);return Q}function JW(J){let Q="",$=Object.keys(J).sort();for(let Z=0,W=$.length;Z<W;Z++)Q+=$[Z]+":"+J[$[Z]]+";";return Q}function $W(J){switch(J){case Int8Array:return 0.007874015748031496;case Uint8Array:return 0.00392156862745098;case Int16Array:return 0.00003051850947599719;case Uint16Array:return 0.000015259021896696422;default:throw Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function KN(J){if(J.search(/\.jpe?g($|\?)/i)>0||J.search(/^data\:image\/jpeg/)===0)return"image/jpeg";if(J.search(/\.webp($|\?)/i)>0||J.search(/^data\:image\/webp/)===0)return"image/webp";if(J.search(/\.ktx2($|\?)/i)>0||J.search(/^data\:image\/ktx2/)===0)return"image/ktx2";return"image/png"}var GN=new g0;class TH{constructor(J={},Q={}){this.json=J,this.extensions={},this.plugins={},this.options=Q,this.cache=new $N,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let $=!1,Z=-1,W=!1,Y=-1;if(typeof navigator<"u"){let X=navigator.userAgent;$=/^((?!chrome|android).)*safari/i.test(X)===!0;let H=X.match(/Version\/(\d+)/);Z=$&&H?parseInt(H[1],10):-1,W=X.indexOf("Firefox")>-1,Y=W?X.match(/Firefox\/([0-9]+)\./)[1]:-1}if(typeof createImageBitmap>"u"||$&&Z<17||W&&Y<98)this.textureLoader=new _Q(this.options.manager);else this.textureLoader=new wQ(this.options.manager);if(this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new a6(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials")this.fileLoader.setWithCredentials(!0)}setExtensions(J){this.extensions=J}setPlugins(J){this.plugins=J}parse(J,Q){let $=this,Z=this.json,W=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(Y){return Y._markDefs&&Y._markDefs()}),Promise.all(this._invokeAll(function(Y){return Y.beforeRoot&&Y.beforeRoot()})).then(function(){return Promise.all([$.getDependencies("scene"),$.getDependencies("animation"),$.getDependencies("camera")])}).then(function(Y){let X={scene:Y[0][Z.scene||0],scenes:Y[0],animations:Y[1],cameras:Y[2],asset:Z.asset,parser:$,userData:{}};return VJ(W,X,Z),D9(X,Z),Promise.all($._invokeAll(function(H){return H.afterRoot&&H.afterRoot(X)})).then(function(){for(let H of X.scenes)H.updateMatrixWorld();J(X)})}).catch(Q)}_markDefs(){let J=this.json.nodes||[],Q=this.json.skins||[],$=this.json.meshes||[];for(let Z=0,W=Q.length;Z<W;Z++){let Y=Q[Z].joints;for(let X=0,H=Y.length;X<H;X++)J[Y[X]].isBone=!0}for(let Z=0,W=J.length;Z<W;Z++){let Y=J[Z];if(Y.mesh!==void 0){if(this._addNodeRef(this.meshCache,Y.mesh),Y.skin!==void 0)$[Y.mesh].isSkinnedMesh=!0}if(Y.camera!==void 0)this._addNodeRef(this.cameraCache,Y.camera)}}_addNodeRef(J,Q){if(Q===void 0)return;if(J.refs[Q]===void 0)J.refs[Q]=J.uses[Q]=0;J.refs[Q]++}_getNodeRef(J,Q,$){if(J.refs[Q]<=1)return $;let Z=$.clone(),W=(Y,X)=>{let H=this.associations.get(Y);if(H!=null)this.associations.set(X,H);for(let[U,K]of Y.children.entries())W(K,X.children[U])};return W($,Z),Z.name+="_instance_"+J.uses[Q]++,Z}_invokeOne(J){let Q=Object.values(this.plugins);Q.push(this);for(let $=0;$<Q.length;$++){let Z=J(Q[$]);if(Z)return Z}return null}_invokeAll(J){let Q=Object.values(this.plugins);Q.unshift(this);let $=[];for(let Z=0;Z<Q.length;Z++){let W=J(Q[Z]);if(W)$.push(W)}return $}getDependency(J,Q){let $=J+":"+Q,Z=this.cache.get($);if(!Z){switch(J){case"scene":Z=this.loadScene(Q);break;case"node":Z=this._invokeOne(function(W){return W.loadNode&&W.loadNode(Q)});break;case"mesh":Z=this._invokeOne(function(W){return W.loadMesh&&W.loadMesh(Q)});break;case"accessor":Z=this.loadAccessor(Q);break;case"bufferView":Z=this._invokeOne(function(W){return W.loadBufferView&&W.loadBufferView(Q)});break;case"buffer":Z=this.loadBuffer(Q);break;case"material":Z=this._invokeOne(function(W){return W.loadMaterial&&W.loadMaterial(Q)});break;case"texture":Z=this._invokeOne(function(W){return W.loadTexture&&W.loadTexture(Q)});break;case"skin":Z=this.loadSkin(Q);break;case"animation":Z=this._invokeOne(function(W){return W.loadAnimation&&W.loadAnimation(Q)});break;case"camera":Z=this.loadCamera(Q);break;default:if(Z=this._invokeOne(function(W){return W!=this&&W.getDependency&&W.getDependency(J,Q)}),!Z)throw Error("Unknown type: "+J);break}this.cache.add($,Z)}return Z}getDependencies(J){let Q=this.cache.get(J);if(!Q){let $=this,Z=this.json[J+(J==="mesh"?"es":"s")]||[];Q=Promise.all(Z.map(function(W,Y){return $.getDependency(J,Y)})),this.cache.add(J,Q)}return Q}loadBuffer(J){let Q=this.json.buffers[J],$=this.fileLoader;if(Q.type&&Q.type!=="arraybuffer")throw Error("THREE.GLTFLoader: "+Q.type+" buffer type is not supported.");if(Q.uri===void 0&&J===0)return Promise.resolve(this.extensions[r0.KHR_BINARY_GLTF].body);let Z=this.options;return new Promise(function(W,Y){$.load(JJ.resolveURL(Q.uri,Z.path),W,void 0,function(){Y(Error('THREE.GLTFLoader: Failed to load buffer "'+Q.uri+'".'))})})}loadBufferView(J){let Q=this.json.bufferViews[J];return this.getDependency("buffer",Q.buffer).then(function($){let Z=Q.byteLength||0,W=Q.byteOffset||0;return $.slice(W,W+Z)})}loadAccessor(J){let Q=this,$=this.json,Z=this.json.accessors[J];if(Z.bufferView===void 0&&Z.sparse===void 0){let Y=tZ[Z.type],X=G6[Z.componentType],H=Z.normalized===!0,U=new X(Z.count*Y);return Promise.resolve(new V8(U,Y,H))}let W=[];if(Z.bufferView!==void 0)W.push(this.getDependency("bufferView",Z.bufferView));else W.push(null);if(Z.sparse!==void 0)W.push(this.getDependency("bufferView",Z.sparse.indices.bufferView)),W.push(this.getDependency("bufferView",Z.sparse.values.bufferView));return Promise.all(W).then(function(Y){let X=Y[0],H=tZ[Z.type],U=G6[Z.componentType],K=U.BYTES_PER_ELEMENT,G=K*H,E=Z.byteOffset||0,N=Z.bufferView!==void 0?$.bufferViews[Z.bufferView].byteStride:void 0,F=Z.normalized===!0,M,R;if(N&&N!==G){let O=Math.floor(E/N),q="InterleavedBuffer:"+Z.bufferView+":"+Z.componentType+":"+O+":"+Z.count,C=Q.cache.get(q);if(!C)M=new U(X,O*N,Z.count*N/K),C=new d6(M,N/K),Q.cache.add(q,C);R=new eJ(C,H,E%N/K,F)}else{if(X===null)M=new U(Z.count*H);else M=new U(X,E,Z.count*H);R=new V8(M,H,F)}if(Z.sparse!==void 0){let O=tZ.SCALAR,q=G6[Z.sparse.indices.componentType],C=Z.sparse.indices.byteOffset||0,k=Z.sparse.values.byteOffset||0,z=new q(Y[1],C,Z.sparse.count*O),S=new U(Y[2],k,Z.sparse.count*H);if(X!==null)R=new V8(R.array.slice(),R.itemSize,R.normalized);R.normalized=!1;for(let I=0,w=z.length;I<w;I++){let b=z[I];if(R.setX(b,S[I*H]),H>=2)R.setY(b,S[I*H+1]);if(H>=3)R.setZ(b,S[I*H+2]);if(H>=4)R.setW(b,S[I*H+3]);if(H>=5)throw Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}R.normalized=F}return R})}loadTexture(J){let Q=this.json,$=this.options,W=Q.textures[J].source,Y=Q.images[W],X=this.textureLoader;if(Y.uri){let H=$.manager.getHandler(Y.uri);if(H!==null)X=H}return this.loadTextureImage(J,W,X)}loadTextureImage(J,Q,$){let Z=this,W=this.json,Y=W.textures[J],X=W.images[Q],H=(X.uri||X.bufferView)+":"+Y.sampler;if(this.textureCache[H])return this.textureCache[H];let U=this.loadImageSource(Q,$).then(function(K){if(K.flipY=!1,K.name=Y.name||X.name||"",K.name===""&&typeof X.uri==="string"&&X.uri.startsWith("data:image/")===!1)K.name=X.uri;let E=(W.samplers||{})[Y.sampler]||{};return K.magFilter=$H[E.magFilter]||j8,K.minFilter=$H[E.minFilter]||S9,K.wrapS=ZH[E.wrapS]||oJ,K.wrapT=ZH[E.wrapT]||oJ,K.generateMipmaps=!K.isCompressedTexture&&K.minFilter!==A9&&K.minFilter!==j8,Z.associations.set(K,{textures:J}),K}).catch(function(){return null});return this.textureCache[H]=U,U}loadImageSource(J,Q){let $=this,Z=this.json,W=this.options;if(this.sourceCache[J]!==void 0)return this.sourceCache[J].then((G)=>G.clone());let Y=Z.images[J],X=self.URL||self.webkitURL,H=Y.uri||"",U=!1;if(Y.bufferView!==void 0)H=$.getDependency("bufferView",Y.bufferView).then(function(G){U=!0;let E=new Blob([G],{type:Y.mimeType});return H=X.createObjectURL(E),H});else if(Y.uri===void 0)throw Error("THREE.GLTFLoader: Image "+J+" is missing URI and bufferView");let K=Promise.resolve(H).then(function(G){return new Promise(function(E,N){let F=E;if(Q.isImageBitmapLoader===!0)F=function(M){let R=new k8(M);R.needsUpdate=!0,E(R)};Q.load(JJ.resolveURL(G,W.path),F,void 0,N)})}).then(function(G){if(U===!0)X.revokeObjectURL(H);return D9(G,Y),G.userData.mimeType=Y.mimeType||KN(Y.uri),G}).catch(function(G){throw console.error("THREE.GLTFLoader: Couldn't load texture",H),G});return this.sourceCache[J]=K,K}assignTexture(J,Q,$,Z){let W=this;return this.getDependency("texture",$.index).then(function(Y){if(!Y)return null;if($.texCoord!==void 0&&$.texCoord>0)Y=Y.clone(),Y.channel=$.texCoord;if(W.extensions[r0.KHR_TEXTURE_TRANSFORM]){let X=$.extensions!==void 0?$.extensions[r0.KHR_TEXTURE_TRANSFORM]:void 0;if(X){let H=W.associations.get(Y);Y=W.extensions[r0.KHR_TEXTURE_TRANSFORM].extendTexture(Y,X),W.associations.set(Y,H)}}if(Z!==void 0)Y.colorSpace=Z;return J[Q]=Y,Y})}assignFinalMaterial(J){let{geometry:Q,material:$}=J,Z=Q.attributes.tangent===void 0,W=Q.attributes.color!==void 0,Y=Q.attributes.normal===void 0;if(J.isPoints){let X="PointsMaterial:"+$.uuid,H=this.cache.get(X);if(!H)H=new o6,m8.prototype.copy.call(H,$),H.color.copy($.color),H.map=$.map,H.sizeAttenuation=!1,this.cache.add(X,H);$=H}else if(J.isLine){let X="LineBasicMaterial:"+$.uuid,H=this.cache.get(X);if(!H)H=new s6,m8.prototype.copy.call(H,$),H.color.copy($.color),H.map=$.map,this.cache.add(X,H);$=H}if(Z||W||Y){let X="ClonedMaterial:"+$.uuid+":";if(Z)X+="derivative-tangents:";if(W)X+="vertex-colors:";if(Y)X+="flat-shading:";let H=this.cache.get(X);if(!H){if(H=$.clone(),W)H.vertexColors=!0;if(Y)H.flatShading=!0;if(Z){if(H.normalScale)H.normalScale.y*=-1;if(H.clearcoatNormalScale)H.clearcoatNormalScale.y*=-1}this.cache.add(X,H),this.associations.set(H,this.associations.get($))}$=H}J.material=$}getMaterialType(){return x8}loadMaterial(J){let Q=this,$=this.json,Z=this.extensions,W=$.materials[J],Y,X={},H=W.extensions||{},U=[];if(H[r0.KHR_MATERIALS_UNLIT]){let G=Z[r0.KHR_MATERIALS_UNLIT];Y=G.getMaterialType(),U.push(G.extendParams(X,W,Q))}else{let G=W.pbrMetallicRoughness||{};if(X.color=new d0(1,1,1),X.opacity=1,Array.isArray(G.baseColorFactor)){let E=G.baseColorFactor;X.color.setRGB(E[0],E[1],E[2],h8),X.opacity=E[3]}if(G.baseColorTexture!==void 0)U.push(Q.assignTexture(X,"map",G.baseColorTexture,l8));if(X.metalness=G.metallicFactor!==void 0?G.metallicFactor:1,X.roughness=G.roughnessFactor!==void 0?G.roughnessFactor:1,G.metallicRoughnessTexture!==void 0)U.push(Q.assignTexture(X,"metalnessMap",G.metallicRoughnessTexture)),U.push(Q.assignTexture(X,"roughnessMap",G.metallicRoughnessTexture));Y=this._invokeOne(function(E){return E.getMaterialType&&E.getMaterialType(J)}),U.push(Promise.all(this._invokeAll(function(E){return E.extendMaterialParams&&E.extendMaterialParams(J,X)})))}if(W.doubleSided===!0)X.side=J9;let K=W.alphaMode||eZ.OPAQUE;if(K===eZ.BLEND)X.transparent=!0,X.depthWrite=!1;else if(X.transparent=!1,K===eZ.MASK)X.alphaTest=W.alphaCutoff!==void 0?W.alphaCutoff:0.5;if(W.normalTexture!==void 0&&Y!==D8){if(U.push(Q.assignTexture(X,"normalMap",W.normalTexture)),X.normalScale=new K0(1,1),W.normalTexture.scale!==void 0){let G=W.normalTexture.scale;X.normalScale.set(G,G)}}if(W.occlusionTexture!==void 0&&Y!==D8){if(U.push(Q.assignTexture(X,"aoMap",W.occlusionTexture)),W.occlusionTexture.strength!==void 0)X.aoMapIntensity=W.occlusionTexture.strength}if(W.emissiveFactor!==void 0&&Y!==D8){let G=W.emissiveFactor;X.emissive=new d0().setRGB(G[0],G[1],G[2],h8)}if(W.emissiveTexture!==void 0&&Y!==D8)U.push(Q.assignTexture(X,"emissiveMap",W.emissiveTexture,l8));return Promise.all(U).then(function(){let G=new Y(X);if(W.name)G.name=W.name;if(D9(G,W),Q.associations.set(G,{materials:J}),W.extensions)VJ(Z,G,W);return G})}createUniqueName(J){let Q=Z8.sanitizeNodeName(J||"");if(Q in this.nodeNamesUsed)return Q+"_"+ ++this.nodeNamesUsed[Q];else return this.nodeNamesUsed[Q]=0,Q}loadGeometries(J){let Q=this,$=this.extensions,Z=this.primitiveCache;function W(X){return $[r0.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(X,Q).then(function(H){return WH(H,X,Q)})}let Y=[];for(let X=0,H=J.length;X<H;X++){let U=J[X],K=UN(U),G=Z[K];if(G)Y.push(G.promise);else{let E;if(U.extensions&&U.extensions[r0.KHR_DRACO_MESH_COMPRESSION])E=W(U);else E=WH(new w8,U,Q);Z[K]={primitive:U,promise:E},Y.push(E)}}return Promise.all(Y)}loadMesh(J){let Q=this,$=this.json,Z=this.extensions,W=$.meshes[J],Y=W.primitives,X=[];for(let H=0,U=Y.length;H<U;H++){let K=Y[H].material===void 0?YN(this.cache):this.getDependency("material",Y[H].material);X.push(K)}return X.push(Q.loadGeometries(Y)),Promise.all(X).then(function(H){let U=H.slice(0,H.length-1),K=H[H.length-1],G=[];for(let N=0,F=K.length;N<F;N++){let M=K[N],R=Y[N],O,q=U[N];if(R.mode===W9.TRIANGLES||R.mode===W9.TRIANGLE_STRIP||R.mode===W9.TRIANGLE_FAN||R.mode===void 0){if(O=W.isSkinnedMesh===!0?new EQ(M,q):new j0(M,q),O.isSkinnedMesh===!0)O.normalizeSkinWeights();if(R.mode===W9.TRIANGLE_STRIP)O.geometry=rZ(O.geometry,g6);else if(R.mode===W9.TRIANGLE_FAN)O.geometry=rZ(O.geometry,tJ)}else if(R.mode===W9.LINES)O=new qQ(M,q);else if(R.mode===W9.LINE_STRIP)O=new Q6(M,q);else if(R.mode===W9.LINE_LOOP)O=new OQ(M,q);else if(R.mode===W9.POINTS)O=new FQ(M,q);else throw Error("THREE.GLTFLoader: Primitive mode unsupported: "+R.mode);if(Object.keys(O.geometry.morphAttributes).length>0)HN(O,W);if(O.name=Q.createUniqueName(W.name||"mesh_"+J),D9(O,W),R.extensions)VJ(Z,O,R);Q.assignFinalMaterial(O),G.push(O)}for(let N=0,F=G.length;N<F;N++)Q.associations.set(G[N],{meshes:J,primitives:N});if(G.length===1){if(W.extensions)VJ(Z,G[0],W);return G[0]}let E=new K8;if(W.extensions)VJ(Z,E,W);Q.associations.set(E,{meshes:J});for(let N=0,F=G.length;N<F;N++)E.add(G[N]);return E})}loadCamera(J){let Q,$=this.json.cameras[J],Z=$[$.type];if(!Z){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}if($.type==="perspective")Q=new z8(RZ.radToDeg(Z.yfov),Z.aspectRatio||1,Z.znear||1,Z.zfar||2000000);else if($.type==="orthographic")Q=new Y6(-Z.xmag,Z.xmag,Z.ymag,-Z.ymag,Z.znear,Z.zfar);if($.name)Q.name=this.createUniqueName($.name);return D9(Q,$),Promise.resolve(Q)}loadSkin(J){let Q=this.json.skins[J],$=[];for(let Z=0,W=Q.joints.length;Z<W;Z++)$.push(this._loadNodeShallow(Q.joints[Z]));if(Q.inverseBindMatrices!==void 0)$.push(this.getDependency("accessor",Q.inverseBindMatrices));else $.push(null);return Promise.all($).then(function(Z){let W=Z.pop(),Y=Z,X=[],H=[];for(let U=0,K=Y.length;U<K;U++){let G=Y[U];if(G){X.push(G);let E=new g0;if(W!==null)E.fromArray(W.array,U*16);H.push(E)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',Q.joints[U])}return new c6(X,H)})}loadAnimation(J){let Q=this.json,$=this,Z=Q.animations[J],W=Z.name?Z.name:"animation_"+J,Y=[],X=[],H=[],U=[],K=[];for(let G=0,E=Z.channels.length;G<E;G++){let N=Z.channels[G],F=Z.samplers[N.sampler],M=N.target,R=M.node,O=Z.parameters!==void 0?Z.parameters[F.input]:F.input,q=Z.parameters!==void 0?Z.parameters[F.output]:F.output;if(M.node===void 0)continue;Y.push(this.getDependency("node",R)),X.push(this.getDependency("accessor",O)),H.push(this.getDependency("accessor",q)),U.push(F),K.push(M)}return Promise.all([Promise.all(Y),Promise.all(X),Promise.all(H),Promise.all(U),Promise.all(K)]).then(function(G){let E=G[0],N=G[1],F=G[2],M=G[3],R=G[4],O=[];for(let C=0,k=E.length;C<k;C++){let z=E[C],S=N[C],I=F[C],w=M[C],b=R[C];if(z===void 0)continue;if(z.updateMatrix)z.updateMatrix();let V=$._createAnimationTracks(z,S,I,w,b);if(V)for(let L=0;L<V.length;L++)O.push(V[L])}let q=new CQ(W,void 0,O);return D9(q,Z),q})}createNodeMesh(J){let Q=this.json,$=this,Z=Q.nodes[J];if(Z.mesh===void 0)return null;return $.getDependency("mesh",Z.mesh).then(function(W){let Y=$._getNodeRef($.meshCache,Z.mesh,W);if(Z.weights!==void 0)Y.traverse(function(X){if(!X.isMesh)return;for(let H=0,U=Z.weights.length;H<U;H++)X.morphTargetInfluences[H]=Z.weights[H]});return Y})}loadNode(J){let Q=this.json,$=this,Z=Q.nodes[J],W=$._loadNodeShallow(J),Y=[],X=Z.children||[];for(let U=0,K=X.length;U<K;U++)Y.push($.getDependency("node",X[U]));let H=Z.skin===void 0?Promise.resolve(null):$.getDependency("skin",Z.skin);return Promise.all([W,Promise.all(Y),H]).then(function(U){let K=U[0],G=U[1],E=U[2];if(E!==null)K.traverse(function(N){if(!N.isSkinnedMesh)return;N.bind(E,GN)});for(let N=0,F=G.length;N<F;N++)K.add(G[N]);return K})}_loadNodeShallow(J){let Q=this.json,$=this.extensions,Z=this;if(this.nodeCache[J]!==void 0)return this.nodeCache[J];let W=Q.nodes[J],Y=W.name?Z.createUniqueName(W.name):"",X=[],H=Z._invokeOne(function(U){return U.createNodeMesh&&U.createNodeMesh(J)});if(H)X.push(H);if(W.camera!==void 0)X.push(Z.getDependency("camera",W.camera).then(function(U){return Z._getNodeRef(Z.cameraCache,W.camera,U)}));return Z._invokeAll(function(U){return U.createNodeAttachment&&U.createNodeAttachment(J)}).forEach(function(U){X.push(U)}),this.nodeCache[J]=Promise.all(X).then(function(U){let K;if(W.isBone===!0)K=new u6;else if(U.length>1)K=new K8;else if(U.length===1)K=U[0];else K=new G8;if(K!==U[0])for(let G=0,E=U.length;G<E;G++)K.add(U[G]);if(W.name)K.userData.name=W.name,K.name=Y;if(D9(K,W),W.extensions)VJ($,K,W);if(W.matrix!==void 0){let G=new g0;G.fromArray(W.matrix),K.applyMatrix4(G)}else{if(W.translation!==void 0)K.position.fromArray(W.translation);if(W.rotation!==void 0)K.quaternion.fromArray(W.rotation);if(W.scale!==void 0)K.scale.fromArray(W.scale)}if(!Z.associations.has(K))Z.associations.set(K,{});else if(W.mesh!==void 0&&Z.meshCache.refs[W.mesh]>1){let G=Z.associations.get(K);Z.associations.set(K,{...G})}return Z.associations.get(K).nodes=J,K}),this.nodeCache[J]}loadScene(J){let Q=this.extensions,$=this.json.scenes[J],Z=this,W=new K8;if($.name)W.name=Z.createUniqueName($.name);if(D9(W,$),$.extensions)VJ(Q,W,$);let Y=$.nodes||[],X=[];for(let H=0,U=Y.length;H<U;H++)X.push(Z.getDependency("node",Y[H]));return Promise.all(X).then(function(H){for(let K=0,G=H.length;K<G;K++)W.add(H[K]);let U=(K)=>{let G=new Map;for(let[E,N]of Z.associations)if(E instanceof m8||E instanceof k8)G.set(E,N);return K.traverse((E)=>{let N=Z.associations.get(E);if(N!=null)G.set(E,N)}),G};return Z.associations=U(W),W})}_createAnimationTracks(J,Q,$,Z,W){let Y=[],X=J.name?J.name:J.uuid,H=[];if($J[W.path]===$J.weights)J.traverse(function(E){if(E.morphTargetInfluences)H.push(E.name?E.name:E.uuid)});else H.push(X);let U;switch($J[W.path]){case $J.weights:U=P9;break;case $J.rotation:U=f9;break;case $J.translation:case $J.scale:U=w9;break;default:switch($.itemSize){case 1:U=P9;break;case 2:case 3:default:U=w9;break}break}let K=Z.interpolation!==void 0?WN[Z.interpolation]:YQ,G=this._getArrayFromAccessor($);for(let E=0,N=H.length;E<N;E++){let F=new U(H[E]+"."+$J[W.path],Q.array,G,K);if(Z.interpolation==="CUBICSPLINE")this._createCubicSplineTrackInterpolant(F);Y.push(F)}return Y}_getArrayFromAccessor(J){let Q=J.array;if(J.normalized){let $=$W(Q.constructor),Z=new Float32Array(Q.length);for(let W=0,Y=Q.length;W<Y;W++)Z[W]=Q[W]*$;Q=Z}return Q}_createCubicSplineTrackInterpolant(J){J.createInterpolant=function($){return new(this instanceof f9?wH:WW)(this.times,this.values,this.getValueSize()/3,$)},J.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function EN(J,Q,$){let Z=Q.attributes,W=new E8;if(Z.POSITION!==void 0){let H=$.json.accessors[Z.POSITION],U=H.min,K=H.max;if(U!==void 0&&K!==void 0){if(W.set(new T(U[0],U[1],U[2]),new T(K[0],K[1],K[2])),H.normalized){let G=$W(G6[H.componentType]);W.min.multiplyScalar(G),W.max.multiplyScalar(G)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let Y=Q.targets;if(Y!==void 0){let H=new T,U=new T;for(let K=0,G=Y.length;K<G;K++){let E=Y[K];if(E.POSITION!==void 0){let N=$.json.accessors[E.POSITION],F=N.min,M=N.max;if(F!==void 0&&M!==void 0){if(U.setX(Math.max(Math.abs(F[0]),Math.abs(M[0]))),U.setY(Math.max(Math.abs(F[1]),Math.abs(M[1]))),U.setZ(Math.max(Math.abs(F[2]),Math.abs(M[2]))),N.normalized){let R=$W(G6[N.componentType]);U.multiplyScalar(R)}H.max(U)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}W.expandByVector(H)}J.boundingBox=W;let X=new o8;W.getCenter(X.center),X.radius=W.min.distanceTo(W.max)/2,J.boundingSphere=X}function WH(J,Q,$){let Z=Q.attributes,W=[];function Y(X,H){return $.getDependency("accessor",X).then(function(U){J.setAttribute(H,U)})}for(let X in Z){let H=QW[X]||X.toLowerCase();if(H in J.attributes)continue;W.push(Y(Z[X],H))}if(Q.indices!==void 0&&!J.index){let X=$.getDependency("accessor",Q.indices).then(function(H){J.setIndex(H)});W.push(X)}if(e0.workingColorSpace!==h8&&"COLOR_0"in Z)console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${e0.workingColorSpace}" not supported.`);return D9(J,Q),EN(J,Q,$),Promise.all(W).then(function(){return Q.targets!==void 0?XN(J,Q.targets,$):J})}var Z7={id:"ios-phone",bezel:0.055,bodyRadius:0.15,screenRadius:0.105,depth:0.085,backColor:4344669,buttons:[{edge:"right",offset:0.35,length:0.3},{edge:"left",offset:0.48,length:0.18},{edge:"left",offset:0.22,length:0.18}],camera:{width:0.39,height:0.44,insetX:0.25,insetY:0.29,lensRadius:0.068,lenses:[[-0.08,0.095],[0.08,-0.095]],flash:[0.085,0.11]}},AH={id:"ios-tablet",bezel:0.065,bodyRadius:0.105,screenRadius:0.045,depth:0.055,backColor:10266031,buttons:[{edge:"top",offset:0.5,length:0.15},{edge:"right",offset:0.78,length:0.13},{edge:"right",offset:0.58,length:0.13}],camera:{width:0.19,height:0.19,insetX:0.15,insetY:0.15,lensRadius:0.045,lenses:[[0,0]],flash:null}},NN={id:"android-phone",bezel:0.035,bodyRadius:0.115,screenRadius:0.08,depth:0.085,backColor:3425353,buttons:[{edge:"right",offset:0.2,length:0.24},{edge:"right",offset:0.65,length:0.32}],camera:{width:0.24,height:0.47,insetX:0.18,insetY:0.29,lensRadius:0.056,lenses:[[0,0.11],[0,-0.11]],flash:[0.1,0]}},qN={...AH,id:"android-tablet",backColor:6912896};function ON(J){let Q=J.name??"",$=/\b(ipad|tablet)\b/i.test(Q),Z=/\b(iphone|phone)\b/i.test(Q),W=$||!Z&&J.portraitAspect>=0.6;return J.platform==="ios"?W?AH:Z7:W?qN:NN}var E6=2.2;function W7(J,Q,$,Z=new v9){let W=-J/2,Y=-Q/2;return Z.moveTo(W+$,Y),Z.lineTo(W+J-$,Y),Z.quadraticCurveTo(W+J,Y,W+J,Y+$),Z.lineTo(W+J,Y+Q-$),Z.quadraticCurveTo(W+J,Y+Q,W+J-$,Y+Q),Z.lineTo(W+$,Y+Q),Z.quadraticCurveTo(W,Y+Q,W,Y+Q-$),Z.lineTo(W,Y+$),Z.quadraticCurveTo(W,Y,W+$,Y),Z}function YW(J,Q,$){let Z=Q||J?.width||900,W=$||J?.height||1950,Y=J?.orientation==="landscape_left"||J?.orientation==="landscape_right",X=J?.orientation==="landscape_left"?-Math.PI/2:J?.orientation==="landscape_right"?Math.PI/2:J?.orientation==="portrait_upside_down"?Math.PI:0;return{aspect:Math.min(Z,W)/Math.max(Z,W),rotation:X,landscape:Y,rawLandscape:Z>W}}function X7(J,Q,$=Z7){let{aspect:Z}=Q,W=new K8,Y=new K8;W.add(Y);let X=E6*Z,H=X+$.bezel*2,U=E6+$.bezel*2,K=0.01-$.depth,G=new x8({color:11910343,metalness:0.88,roughness:0.27}),E=new B8({color:1316896,metalness:0.15,roughness:0.2,clearcoat:1}),N=new x8({color:$.backColor,metalness:0.45,roughness:0.32}),F=new B8({color:463654,metalness:0.6,roughness:0.12,clearcoat:1}),M=[G,E,N,F],R=new j0(new b9(W7(H,U,$.bodyRadius),{depth:$.depth,bevelEnabled:!0,bevelSize:0.012,bevelThickness:0.012,bevelSegments:3,steps:1,curveSegments:12}),G);R.position.z=0.025-$.depth,Y.add(R);let O=new j0(new Z9(W7(H-0.014,U-0.014,$.bodyRadius-0.01),16),E);O.position.z=0.04,Y.add(O);let q=new j0(new Z9(W7(H-0.012,U-0.012,$.bodyRadius-0.01),16),N);q.name="device-back",q.rotation.y=Math.PI,q.position.z=K,Y.add(q);let C=new Z9(W7(X,E6,$.screenRadius),20);Y7(C,X,E6,Q);let k=new D8({map:J,toneMapped:!1}),z=new j0(C,k);z.position.z=0.043,Y.add(z);for(let{edge:f,offset:d,length:h}of $.buttons){let o=new j0(new Q9(f==="top"?h:0.026,f==="top"?0.026:h,$.depth*0.65),G);o.position.set(f==="top"?d:(f==="left"?-1:1)*(H/2+0.015),f==="top"?U/2+0.015:d,(0.025+K)/2),Y.add(o)}let S=new K8;S.name="rear-camera",S.position.set(H/2-$.camera.insetX,U/2-$.camera.insetY,q.position.z+0.001),S.rotation.y=Math.PI,Y.add(S);let I=0.032,w=0.025,b=new j0(new b9(W7($.camera.width,$.camera.height,Math.min($.camera.width,$.camera.height)/4),{depth:0.025,bevelEnabled:!0,bevelSize:0.009,bevelThickness:0.007,bevelSegments:2}),N);b.name="camera-plate",S.add(b);for(let[f,d]of $.camera.lenses){let h=$.camera.lensRadius,o=new j0(new a9(h+0.014,h+0.014,0.025,32),G);o.rotation.x=Math.PI/2,o.name="camera-ring",o.position.set(f,d,I+w/2-0.003),S.add(o);let c=new j0(new y9(h,32),F);c.name="camera-lens",c.position.set(f,d,o.position.z+w/2+0.0005),S.add(c)}let V=new D8({color:15919830});if($.camera.flash){let f=new j0(new y9(0.022,20),V);f.position.set($.camera.flash[0],$.camera.flash[1],I+0.0005),S.add(f)}let L=Q,_=XW(z,Y,X,E6,()=>L);return{root:W,orientation:Y,width:H,height:U,screenPoint:_,setDisplay(f,d){L=d,k.map=f,Y7(C,X,E6,L)},dispose(){W.traverse((f)=>{if(f instanceof j0)f.geometry.dispose()});for(let f of M)f.dispose();k.dispose(),V.dispose()}}}function Y7(J,Q,$,Z){let W=J.getAttribute("position");if(!J.hasAttribute("uv"))J.setAttribute("uv",new O8(new Float32Array(W.count*2),2));let Y=J.getAttribute("uv");for(let X=0;X<W.count;X++){let H=(W.getX(X)+Q/2)/Q,U=(W.getY(X)+$/2)/$;Y.setXY(X,Z.rawLandscape?Z.rotation>0?1-U:U:H,Z.rawLandscape?Z.rotation>0?H:1-H:U)}Y.needsUpdate=!0}function XW(J,Q,$,Z,W){let Y=new QJ,X=new K0,H=new T;J.geometry.computeBoundingBox();let U=J.position.z+(J.geometry.boundingBox?.max.z??0),K=new s8(new T(0,0,1),-U);return(G,E,N,F=!1)=>{if(Q.updateWorldMatrix(!0,!0),N.updateMatrixWorld(!0),X.set(G*2-1,1-E*2),Y.setFromCamera(X,N),!F){let q=Y.intersectObject(J,!1)[0];if(!q)return null;H.copy(q.point),Q.worldToLocal(H)}else if(!Y.ray.clone().applyMatrix4(Q.matrixWorld.clone().invert()).intersectPlane(K,H))return null;let M=Math.min(1,Math.max(0,(H.x+$/2)/$)),R=Math.min(1,Math.max(0,(H.y+Z/2)/Z)),{rotation:O}=W();if(O===-Math.PI/2)return{x:R,y:M};if(O===Math.PI/2)return{x:1-R,y:1-M};if(O===Math.PI)return{x:1-M,y:R};return{x:M,y:1-R}}}function SH(J){let Q=new Set,$=new Set,Z=new Set;J.traverse((Y)=>{if(!(Y instanceof j0))return;Q.add(Y.geometry);for(let X of Array.isArray(Y.material)?Y.material:[Y.material]){$.add(X);for(let H of Object.values(X))if(H instanceof k8)Z.add(H)}});for(let Y of Q)Y.dispose();for(let Y of $)Y.dispose();let W=new Set;for(let Y of Z)if(Y.dispose(),typeof ImageBitmap<"u"&&Y.image instanceof ImageBitmap)W.add(Y.image);for(let Y of W)Y.close()}function jH(J,Q,$){let Z=[];J.traverse((R)=>{if(R instanceof j0&&R.name==="device-screen")Z.push(R)});let W=Z[0];if(!W||Z.length!==1)throw Error("Device model must have one device-screen mesh");J.updateMatrixWorld(!0);let Y=new E8().setFromObject(W),X=Y.max.x-Y.min.x,H=Y.max.y-Y.min.y;if(W.matrixWorld.elements.some((R,O)=>!Number.isFinite(R)||Math.abs(R-(O%5===0?1:0))>0.001)||!Number.isFinite(X)||!Number.isFinite(H)||!Number.isFinite(Y.min.z)||!Number.isFinite(Y.max.z)||X<=0||Math.abs(H-2.2)>0.001||Math.abs(Y.min.x+Y.max.x)>0.001||Math.abs(Y.min.y+Y.max.y)>0.001||Y.max.z-Y.min.z>0.001)throw Error("Device model display is not normalized");Y7(W.geometry,X,H,$);let U=W.material,K=new D8({map:Q,toneMapped:!1});W.material=K;let G=new K8,E=new K8;E.add(J),G.add(E);let N=new E8().setFromObject(J),F=$,M=XW(W,E,X,H,()=>F);return{root:G,orientation:E,width:N.max.x-N.min.x,height:N.max.y-N.min.y,setDisplay(R,O){F=O,K.map=R,Y7(W.geometry,X,H,F)},screenPoint:M,dispose(){W.material=U,K.map=null,K.dispose(),E.remove(J)}}}async function H7(J,Q){let $=await fetch(J.url,{signal:Q});if(!$.ok)throw Error(`Device model request failed: ${$.status}`);let Z=await $.arrayBuffer();Q.throwIfAborted();let W=await new ZW().parseAsync(Z,new URL(".",new URL(J.url,globalThis.location.href)).href);if(Q.aborted)SH(W.scene),Q.throwIfAborted();return{asset:W.scene,dispose:()=>SH(W.scene)}}var CJ=2.2,G9=0.075,q6=0.026,yH=0.004,N6=0.008,BJ=G9/2+0.005,vH=BJ+G9/2-0.002,HW=0.9646840148698885,UW=(J)=>Number.isFinite(J)&&J>0.75&&J<1.5;function yQ(J,Q,$,Z,W=0){let Y=Q==="left"?-J+$:yH/2+W,X=Q==="left"?-yH/2-W:J-$,H=-CJ/2+$,U=CJ/2-$,K=new v9;if(Q==="left")K.moveTo(Y+Z,H),K.lineTo(X,H),K.lineTo(X,U),K.lineTo(Y+Z,U),K.quadraticCurveTo(Y,U,Y,U-Z),K.lineTo(Y,H+Z),K.quadraticCurveTo(Y,H,Y+Z,H);else K.moveTo(Y,H),K.lineTo(X-Z,H),K.quadraticCurveTo(X,H,X,H+Z),K.lineTo(X,U-Z),K.quadraticCurveTo(X,U,X-Z,U),K.lineTo(Y,U);return K.closePath(),K}function bH(J,Q,$){let Z=new v9;return Z.moveTo(-J/2+$,-Q/2),Z.lineTo(J/2-$,-Q/2),Z.quadraticCurveTo(J/2,-Q/2,J/2,-Q/2+$),Z.lineTo(J/2,Q/2-$),Z.quadraticCurveTo(J/2,Q/2,J/2-$,Q/2),Z.lineTo(-J/2+$,Q/2),Z.quadraticCurveTo(-J/2,Q/2,-J/2,Q/2-$),Z.lineTo(-J/2,-Q/2+$),Z.quadraticCurveTo(-J/2,-Q/2,-J/2+$,-Q/2),Z.closePath(),Z}function FN(J){return bH(J-q6*2-0.02,CJ-q6*2-0.04,0.07)}function fH(J,Q,$,Z=HW){let W=CJ-2*q6,Y=Z*W/2+q6,X=new K8,H=new K8;X.add(H);let U=new K8,K=new K8;H.add(U,K);let G=new x8({color:10726322,metalness:0.9,roughness:0.28}),E=new x8({color:12896976,metalness:0.95,roughness:0.16}),N=new B8({color:724240,metalness:0.1,roughness:0.2,clearcoat:1}),F=new B8({color:2896439,metalness:0.35,roughness:0.52,clearcoat:0.4,clearcoatRoughness:0.6}),M=new B8({color:1711650,metalness:0.55,roughness:0.3,clearcoat:1}),R=new B8({color:397346,metalness:0.6,roughness:0.1,clearcoat:1}),O=new D8({color:15919830}),q=new D8({map:J,toneMapped:!1}),C=new D8({colorWrite:!1,depthWrite:!1}),k=new D8({map:J,toneMapped:!1}),z=[G,E,N,F,M,R,O,q,C,k];U.position.z=BJ;let S=new K8;S.position.z=-BJ,U.add(S);function I(y,g,p){let Y0=new j0(new b9(yQ(Y,g,N6,0.1,N6),{depth:G9-N6*2,bevelEnabled:!0,bevelSize:N6,bevelThickness:N6,bevelSegments:3,curveSegments:12}),G);Y0.position.z=-G9/2+N6,y.add(Y0);let $0=new j0(new Z9(yQ(Y,g,0.01,0.095,0.002),12),N);$0.position.z=G9/2+0.001,y.add($0);let e=new j0(new Z9(yQ(Y,g==="left"?"right":"left",0.01,0.095,0.002),12),p);e.name=`${g}-back`,e.rotation.y=Math.PI,e.position.set(0,0,-G9/2-0.001),y.add(e);let k0=new Z9(yQ(Y,g,q6,0.076));k0.computeBoundingBox();let C0=new j0(k0,C);return C0.name=`${g}-inner-screen`,C0.position.z=G9/2+0.003,y.add(C0),C0}let w=I(S,"left",N),b=I(K,"right",F),V=2*(Y-q6),L=new MJ(V,W,40,48),_=L.getAttribute("position"),f=L.getAttribute("uv"),d=new Float32Array(_.count);for(let y=0;y<_.count;y++){let g=_.getY(y),p=V/2,Y0=W/2,$0=0.076,e=Math.max(0,Math.abs(g)-(Y0-0.076)),k0=p-0.076+Math.sqrt(Math.max(0,0.005776-e*e)),C0=Math.max(-k0,Math.min(k0,_.getX(y)));d[y]=C0,f.setXY(y,C0/V+0.5,g/W+0.5)}f.needsUpdate=!0;let h=new j0(L,q);h.name="continuous-inner-screen",H.add(h);let o=0.15,c=new j0(new a9(vH,vH,CJ-0.012,32,1,!1,Math.PI/2+o,Math.PI-o*2),E);c.name="hinge-spine",c.position.z=BJ,H.add(c);let n=new j0(new Z9(FN(Y)),k);n.name="cover-screen",n.position.set(-Y/2,0,-G9/2-0.003),n.rotation.y=Math.PI,S.add(n);let u=new K8;u.name="rear-camera";let G0=0.46,X0=0.2;u.position.set(Y-0.07-G0/2,CJ/2-0.08-X0/2,-G9/2-0.002),u.rotation.y=Math.PI,K.add(u);let _0=0.02,S0=new j0(new b9(bH(G0,X0,0.07),{depth:_0,bevelEnabled:!0,bevelSize:0.008,bevelThickness:0.006,bevelSegments:3,curveSegments:12}),M);S0.name="camera-plate",u.add(S0);let l0=_0+0.006;for(let[y,g]of[[-0.14,0.05],[-0.01,0.05],[0.105,0.036]]){let p=new j0(new a9(g+0.012,g+0.012,0.012,32),G);p.rotation.x=Math.PI/2,p.position.set(y,0,l0+0.004),u.add(p);let Y0=new j0(new y9(g,32),R);Y0.name="camera-lens",Y0.position.set(y,0,l0+0.0105),u.add(Y0)}let u0=new j0(new y9(0.018,20),O);u0.position.set(0.185,0.045,l0+0.0005),u.add(u0);for(let[y,g]of[[0.52,0.16],[0.2,0.3]]){let p=new j0(new Q9(0.02,g,G9*0.45),G);p.position.set(Y+0.008,y,0),K.add(p)}let a=new QJ,H0=new K0,U0=new T,F0=null,r=Q,J0=$,y0=()=>{let y=J0>=90;h.visible=y,w.visible=y,b.visible=y,n.visible=!y},A=(y)=>{J0=Math.max(0,Math.min(180,y)),U.rotation.y=Math.PI*(1-J0/180),c.rotation.y=U.rotation.y/2;let g=U.rotation.y,p=Math.cos(g),Y0=Math.sin(g),$0=G9/2+0.004-BJ;for(let e=0;e<_.count;e++){let k0=d[e];if(k0<0)_.setXYZ(e,k0*p+$0*Y0,_.getY(e),-k0*Y0+$0*p+BJ);else _.setXYZ(e,k0,_.getY(e),$0+BJ)}_.needsUpdate=!0,L.computeBoundingBox(),L.computeBoundingSphere(),y0()},j=(y,g)=>{r=g,q.map=y,k.map=y,n.geometry.computeBoundingBox();let p=n.geometry.boundingBox,Y0=n.geometry.getAttribute("uv"),$0=n.geometry.getAttribute("position");for(let e=0;e<Y0.count;e++){let k0=($0.getX(e)-p.min.x)/(p.max.x-p.min.x),C0=($0.getY(e)-p.min.y)/(p.max.y-p.min.y);Y0.setXY(e,k0,C0)}Y0.needsUpdate=!0,y0()};return A($),j(J,Q),{root:X,orientation:H,width:Y*2,height:CJ,innerAspect:Z,setAngle:A,setDisplay:j,screenPoint(y,g,p,Y0=!1){H.updateWorldMatrix(!0,!0),p.updateMatrixWorld(!0),H0.set(y*2-1,1-g*2),a.setFromCamera(H0,p);let $0=n.visible?[n]:[w,b],e=a.intersectObjects($0,!1)[0];if(!e&&!Y0)return F0=null,null;let k0=e?.object??(F0?.visible?F0:$0[0]);if(!k0)return null;if(e)F0=k0;if(e)U0.copy(e.point);else{let x=new T(0,0,1).transformDirection(k0.matrixWorld),Q0=new T().setFromMatrixPosition(k0.matrixWorld),Z0=x.dot(Q0.clone().sub(a.ray.origin))/x.dot(a.ray.direction);if(!Number.isFinite(Z0))return null;U0.copy(a.ray.direction).multiplyScalar(Z0).add(a.ray.origin)}k0.worldToLocal(U0);let C0=k0.geometry.boundingBox,h0=Math.max(0,Math.min(1,(U0.x-C0.min.x)/(C0.max.x-C0.min.x))),P=Math.max(0,Math.min(1,(C0.max.y-U0.y)/(C0.max.y-C0.min.y))),D=k0===n?h0:(k0===w?h0:1+h0)/2;return r.rotation===Math.PI?{x:1-D,y:1-P}:{x:D,y:P}},dispose(){X.traverse((y)=>{if(y instanceof j0)y.geometry.dispose()});for(let y of z)y.dispose()}}}function vQ(J,Q=requestAnimationFrame,$=cancelAnimationFrame){let Z=null,W=!1;return{invalidate(){if(W||Z!==null)return;Z=Q(()=>{if(Z=null,!W)J()})},dispose(){if(W=!0,Z!==null)$(Z);Z=null}}}function bQ(J){let Q=J.clone().normalize();if(Q.w<0)Q.set(-Q.x,-Q.y,-Q.z,-Q.w);let $=Math.hypot(Q.x,Q.y,Q.z);return $<0.00000001?new T:new T(Q.x,Q.y,Q.z).multiplyScalar(2*Math.atan2($,Q.w)/$)}function _J(J){let Q=J.length();return Q<0.00000001?new J8:new J8().setFromAxisAngle(J.clone().divideScalar(Q),Q)}var hH=0.006,RN=0.5,MN=0.78,EW=2*Math.PI/RN,kN=EW*MN,U7=0.008333333333333333,DN=4.5,xH=22,KW=1.1,GW=2;function fQ(J){let Q=new J8,$=new J8,Z=new T,W=new T,Y=null,X=null,H=null,U=!1,K=!1,G=-1/0,E=(R,O)=>{$.copy(R).normalize(),Y={at:O,rotation:Q.clone(),velocity:Z.clone(),steps:0}},N=(R)=>{if(!H)return;if(R-G>100)W.set(0,0,0);let O=$.clone().premultiply(_J(W.clone().multiplyScalar(0.085)));Z.multiplyScalar(0.2).addScaledVector(W,0.8).clampLength(0,xH);let q=H.x!==0||H.y!==0,C=H.rest;if(H=null,q&&Z.length()>=DN){let k=Q.clone().premultiply(_J(Z.clone().multiplyScalar(1/KW)));$.copy(J.choose(k)).normalize(),X={at:R,rotation:Q.clone(),velocity:Z.clone(),correction:bQ($.clone().multiply(k.invert()))};return}if(q)E(J.choose(O),R);else E(C,R)},F=(R,O=!1)=>{if(U||!Number.isFinite(R))return!1;if(X){let w=Math.max(0,(R-X.at)/1000),b=Math.exp(-KW*w),V=Math.exp(-GW*w),L=_J(X.correction.clone().multiplyScalar(1-(1+GW*w)*V));if(Q.copy(X.rotation).premultiply(_J(X.velocity.clone().multiplyScalar((1-b)/KW))).premultiply(L).normalize(),Z.copy(X.velocity).multiplyScalar(b).applyQuaternion(L).addScaledVector(X.correction,GW**2*w*V),O||Q.angleTo($)<0.01&&Z.length()<0.08)X=null,Q.copy($),Z.set(0,0,0);return!0}if(H){let w=Math.min(0.05,Math.max(0,(R-H.at)/1000));H.at=R;let b=Math.ceil(w*120),V=b?w/b:0;for(let L=0;L<b;L++){let _=bQ($.clone().multiply(Q.clone().invert()));if(_.lengthSq()>0.0000000001){let h=_.clone().normalize(),o=Math.round((H.error.dot(h)-_.length())/(2*Math.PI));_.addScaledVector(h,o*2*Math.PI)}H.error.copy(_);let f=2*Math.PI/0.68,d=_.clampLength(0,1.2).multiplyScalar(f*f).addScaledVector(Z,-2.24*f);Z.addScaledVector(d,V).clampLength(0,9),Q.premultiply(_J(Z.clone().multiplyScalar(V))).normalize()}if(O)Q.copy($),Z.set(0,0,0);return b>0||O}if(!Y)return!1;let q=Math.max(0,(R-Y.at)/1000),C=Math.min(240,Math.floor(q/U7)),k=(w,b,V)=>{let _=bQ($.clone().multiply(w.clone().invert())).multiplyScalar(EW*EW).addScaledVector(b,-2*kN);b.addScaledVector(_,V).clampLength(0,9),w.premultiply(_J(b.clone().multiplyScalar(V))).normalize()};for(;Y.steps<C;Y.steps++)k(Y.rotation,Y.velocity,U7);Q.copy(Y.rotation),Z.copy(Y.velocity);let z=Y.rotation.clone(),S=Y.velocity.clone();k(z,S,U7);let I=Math.min(1,(q-C*U7)/U7);if(Q.slerp(z,I),Z.lerp(S,I),O||C===240||Q.angleTo($)<0.0005&&Z.length()<0.005)Q.copy($),Z.set(0,0,0),Y=null;return!0},M=(R)=>{if(U||H)return;F(R),H={start:Q.clone(),rest:$.clone(),x:0,y:0,error:new T,at:R},$.copy(Q),W.set(0,0,0),G=-1/0,Y=null,X=null};return{rotation:Q,setPose(R,O,q=!1){if(F(O),H=null,X=null,E(R,O),q)Q.copy($),Z.set(0,0,0),Y=null},dragActive(R,O){if(R){if(H||X)F(O),H=null,X=null;M(O)}else F(O),N(O)},orbit(R,O,q){if(U||![R,O,q].every(Number.isFinite)||!R&&!O)return;if(F(q),M(q),!H)return;let C=$.clone();H.x+=R,H.y+=O,$.copy(_J(new T(H.y*hH,H.x*hH,0))).multiply(H.start).normalize();let k=(q-G)/1000;if(W.copy(bQ($.clone().multiply(C.invert()))),k>0&&k<0.1)W.divideScalar(k).clampLength(0,xH);else W.set(0,0,0);G=q},hold(R,O){if(U===R)return;if(R)K=H!==null||X!==null,H=null,X=null,Y=null,Z.set(0,0,0);if(U=R,!R){if(K)E(J.choose(Q.clone()),O);else if(Q.angleTo($)>0.0005)E($,O);K=!1}},advance:F,needsFrame(){return!U&&(Y!==null||X!==null||H!==null&&(Q.angleTo($)>0.0005||Z.length()>0.005))},reset(R,O){F(O),H=null,X=null,E(R,O)}}}function hQ(){let J=new T,Q=new T,$=new T,Z=new E8,W=1,Y=1,X=0,H=1,U=1,K=0,G=!1,E=!1,N=!1,F=()=>{J.copy(Q),W=Y,$.set(0,0,0),X=0,E=!1},M=(R,O=!1)=>{if(N)return!1;let q=Math.max(0,(R-K)/1000);if(K=R,!E)return!1;if(O)return F(),!0;let C=14,k=Math.exp(-C*q),z=J.clone().sub(Q),S=$.clone().addScaledVector(z,C);J.copy(z).addScaledVector(S,q).multiplyScalar(k).add(Q),$.addScaledVector(S,-C*q).multiplyScalar(k);let I=W-Y,w=X+C*I;if(W=Y+(I+w*q)*k,X=(X-C*w*q)*k,E=J.distanceTo(Q)>0.0005||$.length()>0.005||Math.abs(W-Y)>0.0005||Math.abs(X)>0.005,!E)F();return!0};return{center:J,setBounds(R,O,q,C,k=!1){if(R.isEmpty())return;M(C),Z.copy(R),U=Math.tan(O),H=U*q,Z.getCenter(Q),Q.z=0;let z=Z.getSize(new T);if(Y=Math.max(1,Math.max(z.x/H,z.y/U)*0.565+Z.max.z),E=!0,k||!G)K=C,F();else M(C);G=!0},advance:M,distance(){let R=Math.max(Math.abs(Z.min.x-J.x)/H,Math.abs(Z.max.x-J.x)/H,Math.abs(Z.min.y-J.y)/U,Math.abs(Z.max.y-J.y)/U);return Math.max(W,R*1.02+Z.max.z,1)},hold(R,O){N=R,K=O},needsFrame(){return E&&!N}}}var LN=new T(0,1,0);function xQ(J,Q){let $=null,Z=1/0;for(let W of Q){let Y=J.clone().multiply(W.rotation.clone().invert()),X=2*Math.atan2(Y.y,Y.w),H=Math.max(-W.yawLimit,Math.min(W.yawLimit,Math.atan2(Math.sin(X),Math.cos(X)))),U=W.rotation.clone().premultiply(new J8().setFromAxisAngle(LN,H)),K=U.angleTo(J);if(K<Z-0.00000001)Z=K,$={...W,rotation:U}}return $}var zN=450,gH=850;function VN(J){let Q=new J7({canvas:J.canvas,alpha:!0,antialias:!0,powerPreference:"low-power"});Q.outputColorSpace=l8;let $=()=>{let r=new $6(J.source);return r.colorSpace=l8,r.minFilter=j8,r.magFilter=j8,r.generateMipmaps=!1,r},Z=$(),W=J.source.width,Y=J.source.height,X=new i9,H=new z8(32,1,0.1,30);H.position.z=5.5;let U=new X6(16777215,2.4),K=new K9(15003135,5);K.position.set(-3,4,5);let G=new K9(16777215,4);G.position.set(3,1,-3);let E=new K9(10464468,2);E.position.set(-2,-2,-4),X.add(U,K,G,E);let N=null,F=YW(N,J.source.width,J.source.height),M=J.profile??Z7,R=J.foldAngle??null,O=R!==null&&M.id.startsWith("android")?0:F.rotation,q=null,C=null,k=J.model??null,z=null,S=null,I=null,w=()=>J.source.width/J.source.height,b=UW(w())?w():HW,V=(r,J0=F)=>fH(Z,J0,r,b),L=(r)=>{if(!I)return r;let J0=Math.min(1,(performance.now()-I.startedAt)/gH),y0=J0*J0*(3-2*J0);return I.from+(I.to-I.from)*y0},_=R!==null&&M.id.startsWith("android")?V(R):X7(Z,F,M);X.add(_.root);let f=!1,d=new J8,h=fQ({choose:(r)=>xQ(r,[{rotation:new J8,yawLimit:Math.PI/3}]).rotation});h.setPose(d,performance.now(),!0);let o=hQ(),c=()=>globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,n={width:0,height:0,pixelRatio:1},u={width:0,height:0,pixelRatio:0},G0=null,X0=(r=!1)=>{if(!n.width||!n.height)return;H.aspect=n.width/n.height;let J0=new E8(new T(-_.width/2,-_.height/2,0),new T(_.width/2,_.height/2,0));if(C&&S)J0.union(S);J0.applyMatrix4(new g0().makeRotationZ(O));let y0=J0.getSize(new T),A=y0.x/y0.y;if(A!==G0)G0=A,J.onFramingAspect?.(A);_.root.updateMatrixWorld(!0),o.setBounds(new E8().setFromObject(_.root),H.fov*Math.PI/360,H.aspect,performance.now(),r),_0()},_0=()=>{H.position.set(o.center.x,o.center.y,o.distance()),H.lookAt(o.center.x,o.center.y,0),H.updateProjectionMatrix()},S0=()=>{_.root.quaternion.copy(h.rotation),_.orientation.rotation.z=O},l0=vQ(()=>{if(f||!n.width||!n.height)return;try{if(u.width!==n.width||u.height!==n.height||u.pixelRatio!==n.pixelRatio)Q.setDrawingBufferSize(n.width,n.height,n.pixelRatio),u=n;let r=performance.now();if(h.advance(r,c()))S0(),X0(c());if(q){let J0=Math.min(1,(r-q.startedAt)/zN),y0=J0*J0*(3-2*J0);if(O=q.from+(q.to-q.from)*y0,J0===1)q=null;S0(),X0(c())}if(I&&"setAngle"in _){let J0=Math.min(1,(r-I.startedAt)/gH),y0=J0*J0*(3-2*J0);if(_.setAngle(I.from+(I.to-I.from)*y0),J0===1)I=null;X0(c())}if(o.advance(r,c()),_0(),Q.render(X,H),h.needsFrame()||o.needsFrame()||q||I)l0.invalidate()}catch{J.onUnavailable()}}),u0=(r=M)=>{let J0=YW(N,J.source.width,J.source.height),y0=W!==J.source.width||Y!==J.source.height;if(y0||r!==M||J0.aspect!==F.aspect||J0.rawLandscape!==F.rawLandscape||J0.rotation!==F.rotation){if(y0){let y=Z;Z=$(),W=J.source.width,Y=J.source.height,_.setDisplay(Z,J0),y.dispose()}let A=w(),j=UW(A)&&A!==b;if(j)b=A;if(!C&&"setAngle"in _&&j){let y=L(R??180);X.remove(_.root),_.dispose(),_=V(y,J0),X.add(_.root)}else if(!C&&!("setAngle"in _)&&(r!==M||J0.aspect!==F.aspect))X.remove(_.root),_.dispose(),_=X7(Z,J0,r),X.add(_.root);else _.setDisplay(Z,J0);if(J0.rotation!==F.rotation)if(r.id.startsWith("android")&&!("setAngle"in _)&&!c()){let y=Math.atan2(Math.sin(J0.rotation-O),Math.cos(J0.rotation-O));q={from:O,to:O+y,startedAt:performance.now()}}else q=null,O="setAngle"in _?0:J0.rotation;F=J0,M=r,S0(),X0(!q)}S0()},a=Q7({load:H7,onError:J.onModelError,install(r){let J0=f?null:r?jH(r.asset,Z,F):R!==null&&M.id.startsWith("android")?V(R):X7(Z,F,M);if(I=null,X.remove(_.root),_.dispose(),C=r,!J0)return;if(_=J0,X.add(_.root),z)if(C)_.orientation.add(z.asset);else z.asset.removeFromParent();S0(),X0(!0),l0.invalidate()}}),H0=Q7({load:H7,onError:J.onModelError,install(r){let J0=r?new E8().setFromObject(r.asset):null;if(J0&&(J0.isEmpty()||![...J0.min.toArray(),...J0.max.toArray()].every(Number.isFinite)))throw Error("Device accessory has invalid bounds");if(z?.asset.removeFromParent(),z=r,S=J0,f)return;if(C&&z)_.orientation.add(z.asset);X0(!0),l0.invalidate()}}),U0=(r)=>{H0.set(r?.modelId===k?.id?r:null)},F0=(r)=>{r.preventDefault(),J.onUnavailable()};return J.canvas.addEventListener("webglcontextlost",F0),S0(),a.set(J.model??null),U0(J.accessory??null),{setModel(r){if(r?.id!==k?.id||r?.url!==k?.url)H0.set(null);k=r,a.set(r)},setAccessory:U0,setFoldAngle(r){if(f||r===R)return;let J0=R;if(R=r,C)return;if(r===null||!("setAngle"in _))X.remove(_.root),_.dispose(),_=r===null?X7(Z,F,M):V(r),X.add(_.root),q=null,O=r===null?F.rotation:0,I=null,S0(),X0(!0);else{let y0=L(J0??r);if(c())I=null,_.setAngle(r),X0(!0);else I={from:y0,to:r,startedAt:performance.now()}}l0.invalidate()},frameUpdated(){if(f)return;u0(),Z.needsUpdate=!0,l0.invalidate()},setScreen(r,J0=M){if(f)return;N=r,u0(J0),l0.invalidate()},resize(r,J0,y0){if(f)return;if(![r,J0,y0].every(Number.isFinite)||r<=0||J0<=0)return;let A=Math.min(2,Math.max(1,y0));if(n.width===r&&n.height===J0&&n.pixelRatio===A)return;n={width:r,height:J0,pixelRatio:A},X0(!0),l0.invalidate()},screenPoint(r,J0,y0=!1){if(f)return null;return S0(),_.screenPoint(r,J0,H,y0)},orbit(r,J0){if(f)return;h.orbit(r*n.width,J0*n.height,performance.now()),l0.invalidate()},setInteractionActive(r,J0){if(f)return;let y0=performance.now();if(J0==="orbit")h.dragActive(r,y0);else h.hold(r,y0),o.hold(r,y0);l0.invalidate()},resetPose(){if(f)return;h.reset(d,performance.now()),l0.invalidate()},dispose(){if(f)return;f=!0,l0.dispose();let r=C!==null;if(H0.dispose(),a.dispose(),J.canvas.removeEventListener("webglcontextlost",F0),X.remove(_.root),!r)_.dispose();Z.dispose(),Q.dispose(),Q.forceContextLoss()}}}class NW extends i9{constructor(){super();let J=new Q9;J.deleteAttribute("uv");let Q=new x8({side:f8}),$=new x8,Z=new W6(16777215,900,28,2);Z.position.set(0.418,16.199,0.3),this.add(Z);let W=new j0(J,Q);W.position.set(-0.757,13.219,0.717),W.scale.set(31.713,28.305,28.591),this.add(W);let Y=new J6(J,$,6),X=new G8;X.position.set(-10.906,2.009,1.846),X.rotation.set(0,-0.195,0),X.scale.set(2.328,7.905,4.651),X.updateMatrix(),Y.setMatrixAt(0,X.matrix),X.position.set(-5.607,-0.754,-0.758),X.rotation.set(0,0.994,0),X.scale.set(1.97,1.534,3.955),X.updateMatrix(),Y.setMatrixAt(1,X.matrix),X.position.set(6.167,0.857,7.803),X.rotation.set(0,0.561,0),X.scale.set(3.927,6.285,3.687),X.updateMatrix(),Y.setMatrixAt(2,X.matrix),X.position.set(-2.017,0.018,6.124),X.rotation.set(0,0.333,0),X.scale.set(2.002,4.566,2.064),X.updateMatrix(),Y.setMatrixAt(3,X.matrix),X.position.set(2.291,-0.756,-2.621),X.rotation.set(0,-0.286,0),X.scale.set(1.546,1.552,1.496),X.updateMatrix(),Y.setMatrixAt(4,X.matrix),X.position.set(-2.193,-0.369,-5.547),X.rotation.set(0,0.516,0),X.scale.set(3.875,3.487,2.986),X.updateMatrix(),Y.setMatrixAt(5,X.matrix),this.add(Y);let H=new j0(J,O6(50));H.position.set(-16.116,14.37,8.208),H.scale.set(0.1,2.428,2.739),this.add(H);let U=new j0(J,O6(50));U.position.set(-16.109,18.021,-8.207),U.scale.set(0.1,2.425,2.751),this.add(U);let K=new j0(J,O6(17));K.position.set(14.904,12.198,-1.832),K.scale.set(0.15,4.265,6.331),this.add(K);let G=new j0(J,O6(43));G.position.set(-0.462,8.89,14.52),G.scale.set(4.38,5.441,0.088),this.add(G);let E=new j0(J,O6(20));E.position.set(3.235,11.486,-12.541),E.scale.set(2.5,2,0.1),this.add(E);let N=new j0(J,O6(100));N.position.set(0,20,0),N.scale.set(1,0.1,1),this.add(N)}dispose(){let J=new Set;this.traverse((Q)=>{if(Q.isMesh)J.add(Q.geometry),J.add(Q.material)});for(let Q of J)Q.dispose()}}function O6(J){return new VQ({color:0,emissive:16777215,emissiveIntensity:J})}function pH(J,Q,$){return J===1?{x:Q,y:$}:{x:$,y:1-Q}}function lH(J,Q){return J.width>0&&J.height>0&&Math.abs(J.width/J.height-Q.width/Q.height)<=1/J.height+1/Q.height}function F6(J){return J?`${J.screenId}:${J.width}:${J.height}:${J.orientation}`:""}function mH(J,Q){let $=J.getObjectByName("left-half"),Z=J.getObjectByName("right-half"),W=J.getObjectByName("cover-display"),Y=J.getObjectByName("inner-display-left"),X=J.getObjectByName("inner-display-right");if(!$||!Z||!(W instanceof j0)||!(Y instanceof j0)||!(X instanceof j0))throw Error("Duo model must have two hinge groups and all three display meshes");let H={1:[W],3:[Y,X]},U=[1,3].map((k)=>{let z=new E8;for(let I of H[k])I.geometry.computeBoundingBox(),z.union(I.geometry.boundingBox);let S=z.getSize(new T);if(![S.x,S.y].every((I)=>Number.isFinite(I)&&I>0))throw Error("Invalid Duo display bounds");return{bounds:z,size:S}}),K=new K8,G=new K8;G.add(J),K.add(G);let E=Number.NaN,N=new E8,F=new g0,M=new g0,R={1:new D8({map:Q[1],toneMapped:!1}),3:new D8({map:Q[3],toneMapped:!1})},O=new Map;for(let k of[1,3]){let{bounds:z,size:S}=U[k===1?0:1];for(let I of H[k]){let w=I.geometry.getAttribute("position"),b=new Float32Array(w.count*2);for(let V=0;V<w.count;V++){let L=(w.getX(V)-z.min.x)/S.x;b[V*2]=k===1?1-L:L,b[V*2+1]=(w.getY(V)-z.min.y)/S.y}I.geometry.setAttribute("uv",new V8(b,2)),O.set(I,I.material),I.material=R[k]}}let q=new QJ,C=null;return{root:K,setAngle(k){if(k===E)return;E=k;let z=(180-Math.min(180,Math.max(0,k)))*Math.PI/360;$.rotation.y=z,Z.rotation.y=-z,G.position.set(0,0,0),K.updateWorldMatrix(!0,!0),M.copy(K.matrixWorld).invert(),N.makeEmpty(),J.traverse((S)=>{if(!(S instanceof j0))return;if(!S.geometry.boundingBox)S.geometry.computeBoundingBox();if(!S.geometry.boundingBox)return;F.multiplyMatrices(M,S.matrixWorld),N.union(S.geometry.boundingBox.clone().applyMatrix4(F))}),G.position.copy(N.getCenter(new T)).negate()},restFrames(k){K.updateWorldMatrix(!0,!0),M.copy(K.matrixWorld).invert();let z=(I,w)=>{let b=new E8,V=new T,L=new T;for(let _ of I){if(!_.geometry.boundingBox)_.geometry.computeBoundingBox();F.multiplyMatrices(M,_.matrixWorld),b.union(_.geometry.boundingBox.clone().applyMatrix4(F)),V.add(new T().fromBufferAttribute(_.geometry.getAttribute("normal"),0).transformDirection(F)),L.add(new T(0,1,0).transformDirection(F))}return{face:w,center:b.getCenter(new T),normal:V.normalize(),up:L.normalize()}};if(k===1)return[z([W],"cover")];let S=z([Y,X],"inside");return E>20&&E<165?[S,z([Y],"left"),z([X],"right")]:[S]},leafRotation(k){return K.updateWorldMatrix(!0,!0),F.multiplyMatrices(K.matrixWorld.clone().invert(),(k==="left"?$:Z).matrixWorld),new J8().setFromRotationMatrix(F.extractRotation(F))},hingeLeafAt(k,z,S){if(!Number.isFinite(k)||!Number.isFinite(z))return null;K.updateMatrixWorld(!0),S.updateMatrixWorld(!0),q.setFromCamera(new K0(k*2-1,1-z*2),S);let I=q.intersectObject(K,!0)[0]?.object;while(I){if(I===$)return"left";if(I===Z)return"right";I=I.parent??void 0}return null},cancelInput(){C=null},screenPoint(k,z,S,I,w,b=!1){let V=F6(I);if(!I||!w||V!==w)return C=null,null;if(K.updateMatrixWorld(!0),S.updateMatrixWorld(!0),q.setFromCamera(new K0(k*2-1,1-z*2),S),b&&C?.key===V){let n=q.ray.intersectPlane(C.plane,new T),u=n?C.triangle.getBarycoord(n,new T):null;if(!u)return null;let G0=C.uv[0].clone().multiplyScalar(u.x).addScaledVector(C.uv[1],u.y).addScaledVector(C.uv[2],u.z);return pH(C.panel,G0.x,1-G0.y)}let L=q.intersectObject(K,!0)[0];if(!L?.uv||!L.face||!(L.object instanceof j0))return null;let _=H[1].includes(L.object)?1:H[3].includes(L.object)?3:null;if(!_||_!==I.screenId)return null;let f=[L.face.a,L.face.b,L.face.c],d=L.object.geometry.getAttribute("position"),h=new p8(...f.map((n)=>new T().fromBufferAttribute(d,n).applyMatrix4(L.object.matrixWorld))),o=L.object.geometry.getAttribute("uv"),c=f.map((n)=>new K0().fromBufferAttribute(o,n));return C={panel:_,triangle:h,uv:c,plane:h.getPlane(new s8),key:V},pH(_,L.uv.x,1-L.uv.y)},dispose(){for(let[k,z]of O)k.material=z;for(let k of Object.values(R))k.map=null,k.dispose();G.remove(J),C=null}}}var dH=["portrait","landscape_left","portrait_upside_down","landscape_right"],BN=new T(0,0,1),CN=new T(0,1,0);function gQ(J,Q){let $=[];for(let Z of J){let W=Z.normal.clone().normalize();if(W.lengthSq()<0.5)continue;let Y=Z.up.clone().cross(W).normalize(),X=W.clone().cross(Y).normalize(),H=new J8().setFromRotationMatrix(new g0().makeBasis(Y,X,W)).invert();for(let U=0;U<dH.length;U++){if(Z.face==="right"&&U!==0)continue;if(Z.face==="left"&&U!==2)continue;let K=(Q===3?Math.PI/2:0)-U*Math.PI/2,G=H.clone().premultiply(new J8().setFromAxisAngle(BN,K));if(Z.face==="left"||Z.face==="right")G.premultiply(new J8().setFromAxisAngle(new T(1,0,0),Math.PI/12));if(Q===3&&J.some((N)=>(N.face==="left"||N.face==="right")&&N.normal.clone().applyQuaternion(G).z<0.04))continue;let E=Z.face==="cover"?Math.PI/9:Math.PI/3;if(Q===3)for(let N of[-1,1])for(let F=1;F<=60;F++){let M=new J8().setFromAxisAngle(CN,N*F*Math.PI/180);if(J.some((R)=>(R.face==="left"||R.face==="right")&&R.normal.clone().applyQuaternion(G).applyQuaternion(M).z<0.04)){E=Math.min(E,(F-1)*Math.PI/180);break}}$.push({rotation:G,face:Z.face,orientation:dH[U],center:Z.center.clone(),yawLimit:E})}}return $}var IJ=xQ;function pQ(J){let Q=J.hingeAngle??(J.screenId===1?0:180);return J.screenId===1===(Q===0)}function _N(J){let Q=null;return{begin($,Z){if(!J.contains($,Z))return!1;return Q=Math.max(0,Math.min(180,J.angle())),!0},move($){if(Q===null||!Number.isFinite($))return;let Z=Math.max(0,Math.min(180,Q+$*120));if(Z===Q)return;Q=Z,J.change(Z)},end(){if(Q===null)return;Q=null,J.change(null)},get active(){return Q!==null}}}function IN(J){let Q=[1,3].map((j)=>{let y=document.createElement("canvas");y.width=j===1?784:1600,y.height=j===1?1140:1125;let g=y.getContext("2d",{alpha:!1});if(!g)throw Error("Duo display canvas is unavailable");return g.fillStyle="#080a10",g.fillRect(0,0,y.width,y.height),{id:j,canvas:y,context:g}}).map(({id:j,canvas:y,context:g})=>{let p=new $6(y);return p.colorSpace=l8,p.minFilter=p.magFilter=j8,p.generateMipmaps=!1,{id:j,canvas:y,context:g,texture:p}}),$=new J7({canvas:J.canvas,alpha:!0,antialias:!0,powerPreference:"low-power"});$.outputColorSpace=l8;let Z=new i9,W=(()=>{let j=new e6($),y=new NW;try{return j.fromScene(y,0.04)}catch(g){for(let p of Q)p.texture.dispose();throw $.dispose(),$.forceContextLoss(),g}finally{y.dispose(),j.dispose()}})();Z.environment=W.texture;let Y=new z8(36,1,0.1,150),X=new K9(16777215,4);X.position.set(-6,10,14);let H=new K9(13098239,2);H.position.set(8,-3,-5),Z.add(new X6(16777215,2.4),X,H);let U=null,K=null,G="",E="",N=0,F=!1,M={width:0,height:0,ratio:1},R={width:0,height:0,ratio:0},O="inside",q=null,C=null,k=new T,z=new T,S=null,I=null,w=()=>{if(I)clearTimeout(I);I=null,S=null},b=()=>U?gQ(U.restFrames(K?.screenId===1?1:3),K?.screenId===1?1:3):[],V=()=>{if(!U||!K?.supportsPhysicalOrientation||!J.onPanelRequested)return b();let j=gQ(U.restFrames(1),1);return _>20&&_<180?[...gQ(U.restFrames(3),3),...j]:b()},L=fQ({choose(j){let y=IJ(j,V());if(!y)return j;O=y.face;let g=y.face==="cover"?1:3;if(K&&g!==(S??K.screenId)&&J.onPanelRequested)w(),S=g,U?.cancelInput(),J.onPanelRequested(g),I=setTimeout(()=>{w();let p=IJ(L.rotation,b());if(p)O=p.face,L.setPose(p.rotation,performance.now());J0.invalidate()},5000);else if(K&&S===null&&y.orientation!==C&&J.onOrientationRequested)C=y.orientation,q=y.orientation,J.onOrientationRequested(y.orientation);return y.rotation}}),_=180,f=180,d=null,h=null,o=Number.NaN,c=!1,n=hQ(),u=new E8,G0=!0,X0=!1,_0="open",S0=180,l0=new J8,u0=0,a=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,H0=()=>{if(!U)return;let j=h&&o!==_?U.leafRotation(h):null;if(U.setAngle(_),o=_,j&&h){let p=j.multiply(U.leafRotation(h).invert());if(p.angleTo(new J8)>0.00000001)L.setPose(L.rotation.clone().multiply(p),performance.now(),!0)}U.root.quaternion.copy(L.rotation),U.root.position.set(0,0,0);let y=U.restFrames(O==="cover"?1:3),g=y.find((p)=>p.face===O)??y[0];z.copy(g?.center??new T),U.root.position.copy(k).applyQuaternion(U.root.quaternion).negate()},U0=()=>{Y.position.set(n.center.x,n.center.y,n.distance()),Y.lookAt(n.center.x,n.center.y,0),Y.updateProjectionMatrix()},F0=(j=!1)=>{if(!U||!M.width||!M.height)return;Y.aspect=M.width/M.height,n.setBounds(u.setFromObject(U.root),Y.fov*Math.PI/360,Y.aspect,performance.now(),j),U0()},r=()=>Math.abs(_-f)>0.01||k.distanceTo(z)>0.001,J0=vQ(()=>{if(F||!U||!M.width||!M.height)return;try{let j=performance.now(),y=Math.max(0,(j-u0)/1000),g=a?1:1-Math.exp(-14*Math.max(0,(j-u0)/1000||0.016));u0=j;let p=r(),Y0=L.advance(j,a);if(p){if(_+=(f-_)*g,Math.abs(_-f)<=0.01)_=f;if(H0(),k.lerp(z,g),k.distanceTo(z)<=0.001)k.copy(z);H0(),F0(a||y>0.5)}if(Y0)H0(),F0(a||y>0.5);if(n.advance(j,a))U0();if(R.width!==M.width||R.height!==M.height||R.ratio!==M.ratio)$.setDrawingBufferSize(M.width,M.height,M.ratio),R=M;if($.render(Z,Y),p||r()||L.needsFrame()||n.needsFrame())J0.invalidate()}catch{J.onUnavailable()}}),y0=Q7({load:H7,onError(j){J.onModelError?.(j),J.onUnavailable()},install(j){let y=j?mH(j.asset,{1:Q[0].texture,3:Q[1].texture}):null;if(U)Z.remove(U.root),U.dispose();if(U=y,o=Number.NaN,!U||F)return;if(Z.add(U.root),H0(),K?.screenId===1&&_0!=="tent"){let g=IJ(L.rotation,b());if(g)O=g.face,L.setPose(g.rotation,performance.now(),!0),H0()}k.copy(z),H0(),F0(),J0.invalidate()}}),A=(j)=>{j.preventDefault(),J.onUnavailable()};return J.canvas.addEventListener("webglcontextlost",A),y0.set(J.model),{setScreen(j){if(F)return;let y=r()||L.needsFrame();if(F6(K)!==F6(j))G="",N=performance.now(),U?.cancelInput();let g=K,p=S!==null;if(!j||j.screenId===S)w();let Y0=q!==null,$0=Y0&&j?.screenId===g?.screenId,e=j?.screenId!==g?.screenId;q=null,K=j;let k0=j?.hingePose&&j.hingePose!==g?.hingePose,C0=h!==null&&!k0,h0=g?.hingeAngle??(g?.screenId===1?0:180),P=j?.hingeAngle??(j?.screenId===1?0:180);if(!j||C0||k0)X0=!1;else if(g&&h0!==P)X0=!0;let D=X0&&!!j&&pQ(j)&&!p;if(j&&pQ(j))X0=!1;let x=!X0&&j?.screenId===g?.screenId&&j?.hingeAngle===g?.hingeAngle&&j?.orientation!==g?.orientation,Q0=x&&!$0&&!p&&!C0&&!j?.hingePose&&d===null;if(G0||k0||Q0||D)_0=j?.hingePose??(j?.screenId===1?"closed":"open"),S0=j?.hingeAngle??(j?.screenId===1?0:180);if(f=d??j?.hingeAngle??(j?.screenId===1?0:180),G0||k0||D||x&&!$0&&!p&&!C0){h=null,C=j?.orientation??null;let Z0=S0,t=(180-Z0)*Math.PI/360,z0=_0==="closed"?0:Math.PI/2;if(j&&j.width<j.height){if(j.orientation==="landscape_left")z0-=Math.PI/2;if(j.orientation==="landscape_right")z0+=Math.PI/2}if(j?.orientation==="portrait_upside_down")z0-=Math.PI;let O0=_0==="laptop"?new S8(-t+Math.PI/9,-Math.PI/9,Math.PI/2,"YXZ"):_0==="tent"?new S8(Math.PI/2+Math.PI/18,-Math.PI/9,-Math.PI/2,"YXZ"):new S8(0,Math.PI/2*Math.pow(1-Z0/180,3),0,"YXZ");if(l0=new J8().setFromEuler(O0),_0!=="laptop"&&_0!=="tent")l0.premultiply(new J8().setFromAxisAngle(new T(0,0,1),z0));if(j?.screenId===1&&!D&&_0!=="tent"){let I0=IJ(l0,b());if(I0)l0.copy(I0.rotation)}if(G0)_=f;O=j?.screenId===1?"cover":_0==="laptop"?"right":"inside",L.setPose(l0,performance.now(),G0),G0=!1}else if(j&&e&&!p&&!C0&&O==="cover"!==(j.screenId===1)&&(Y0||pQ(j))){let Z0=IJ(L.rotation,b());if(Z0)O=Z0.face,L.setPose(Z0.rotation,performance.now())}if(!y)u0=performance.now();H0(),F0(),J0.invalidate()},setHingePreview(j,y=!1){if(F||j!==null&&(!Number.isFinite(j)||j<0||j>180))return;if(!r())u0=performance.now();if(d=j,j!==null&&!y)h=null;else if(j!==null&&!h&&U)w(),q=null,h=K?.screenId===1&&_>20?"left":"right",L.setPose(L.rotation.clone(),performance.now(),!0);if(L.hold(c||y&&j!==null,performance.now()),f=j??K?.hingeAngle??(K?.screenId===1?0:180),j!==null&&y)_=j,H0(),F0();U?.cancelInput(),J0.invalidate()},setInteractionActive(j,y="touch"){if(F)return;if(y==="orbit"){if(j)h=null;L.dragActive(j,performance.now())}else c=j,L.hold(j||d!==null,performance.now()),n.hold(j,performance.now());J0.invalidate()},rejectOrientation(){if(F||q===null&&S===null)return;w(),q=null,C=K?.orientation??null;let j=b().filter((g)=>g.orientation===K?.orientation),y=IJ(L.rotation,j);if(y)O=y.face,L.setPose(y.rotation,performance.now());J0.invalidate()},frameUpdated(j,y){if(F||K?.screenId!==j)return;let g=F6(K);if(!y&&E===g)return;let p=y??J.sources[j];if(!lH(p,K))return;let Y0=Q[j===1?0:1],{context:$0,canvas:e}=Y0;if(!y&&!G&&performance.now()-N<1500){let h0=document.createElement("canvas");h0.width=h0.height=8;let P=h0.getContext("2d",{willReadFrequently:!0});if(P){if(P.drawImage(p,0,0,8,8),!P.getImageData(0,0,8,8).data.some((D,x)=>x%4!==3&&D>3))return}}$0.save(),$0.fillStyle="#080a10",$0.fillRect(0,0,e.width,e.height),$0.translate(e.width/2,e.height/2);let k0=j===3;if(k0)$0.rotate(Math.PI/2);let C0=Math.min(e.width/(k0?p.height:p.width),e.height/(k0?p.width:p.height));if($0.drawImage(p,-p.width*C0/2,-p.height*C0/2,p.width*C0,p.height*C0),$0.restore(),Y0.texture.needsUpdate=!0,G=F6(K),y)E=G;J0.invalidate()},resize(j,y,g){if(F||![j,y,g].every(Number.isFinite)||j<=0||y<=0)return;M={width:j,height:y,ratio:Math.min(2,Math.max(1,g))},F0(!0),J0.invalidate()},screenPoint(j,y,g=!1){if(F||r()||d!==null||q!==null||S!==null)return null;return H0(),U?.screenPoint(j,y,Y,K,G,g)??null},cancelInput(){h=null,U?.cancelInput()},orbit(j,y){if(F)return;h=null,L.orbit(j*M.width,y*M.height,performance.now()),J0.invalidate()},beginHinge(j,y){if(F||!U||!K)return!1;if(H0(),!U.hingeLeafAt(j,y,Y))return!1;return w(),q=null,h=K.screenId===1&&_>20?"left":"right",L.setPose(L.rotation.clone(),performance.now(),!0),U.cancelInput(),!0},resetPose(){if(F)return;h=null,q=null,w();let j=b().find((y)=>y.orientation===K?.orientation);if(j&&j.orientation!==C&&J.onOrientationRequested)C=j.orientation,q=j.orientation,J.onOrientationRequested(j.orientation);L.reset(j?.rotation??l0,performance.now()),H0(),F0(),J0.invalidate()},dispose(){if(w(),F)return;F=!0,J0.dispose(),y0.dispose(),J.canvas.removeEventListener("webglcontextlost",A);for(let j of Q)j.texture.dispose();Z.environment=null,W.dispose(),$.dispose(),$.forceContextLoss()}}}function PN(J,Q){return{present($,Z,W){let Y=J.getContext("2d");if(!Y)return!1;if(J.width!==Z||J.height!==W)J.width=Z,J.height=W;return Y.drawImage($,0,0,Z,W),Q?.(Z,W),!0}}}function uH(J){let{deltaX:Q,deltaY:$,deltaMode:Z,ctrlKey:W,width:Y,height:X}=J;if(![Q,$,Y,X].every(Number.isFinite)||Y<=0||X<=0)return null;if(Z!==0&&Z!==1&&Z!==2)return null;let H=Z===1?16:Z===2?X:1,U=(K,G)=>Math.min(G,Math.max(-G,K));if(W)return{type:"zoom",delta:U(-$*H*0.01,1)};return{type:"orbit",x:U(-Q*H/Y,0.25),y:U(-$*H/X,0.25)}}function cH(J){let Q=null;return{navigate($){if(Q)return!1;if($.type==="zoom")J.zoomBy($.delta);else J.orbit($.x,$.y);return!0},endWheel(){if(!Q)J.onInteractionActive?.(!1,"orbit")},begin($,Z,W=!1){if(Q)return!1;let Y=W?null:J.screenPoint(Z,!1);if(Q={id:$,mode:Y?"touch":"orbit",last:Z,screen:Y},J.onInteractionActive?.(!0,Q.mode),Y)J.touch("begin",Y);return!0},move($,Z){if(Q?.id!==$)return;if(Q.mode==="touch"){let W=J.screenPoint(Z,!0);if(W)Q.screen=W,J.touch("move",W)}else J.orbit(Z.x-Q.last.x,Z.y-Q.last.y);Q.last=Z},end($){if(!Q||$!==void 0&&Q.id!==$)return;let Z=Q;if(Q=null,Z.mode==="touch"&&Z.screen)J.touch("end",Z.screen);J.onInteractionActive?.(!1,Z.mode)}}}var nH=(J)=>J();var sH=new WeakMap,K7=new Map;function wN(J){let Q=new Map;for(let $ of J){let Z=K7.get($.target);if(!Z)continue;let W=Z.subscriptions;if(Z.waiting){let Y=Z.last?.contentRect;if(Y?.width===$.contentRect.width&&Y.height===$.contentRect.height)W=Z.waiting;Z.waiting=null}Z.last=$;for(let Y of W){let X=Q.get(Y);if(X)X.push($);else Q.set(Y,[$])}}if(Q.size===0)return;nH(()=>{for(let[$,Z]of Q){if(!$.active)continue;try{$.callback(Z)}catch(W){queueMicrotask(()=>{throw W})}}})}function TN(J){let Q=J.ownerDocument.defaultView??window,$=sH.get(Q);if(!$)$=new Q.ResizeObserver(wN),sH.set(Q,$);return $}function oH(J,Q){if(typeof ResizeObserver>"u")return()=>{};let $={callback:Q,active:!0},Z=Array.isArray(J)?J:[J];for(let W of Z){let Y=K7.get(W);if(!Y){let X=TN(W);K7.set(W,{observer:X,subscriptions:new Set([$]),waiting:null,last:null}),X.observe(W);continue}if(Y.subscriptions.add($),!Y.last)continue;(Y.waiting??=new Set).add($),Y.observer.unobserve(W),Y.observer.observe(W)}return()=>{if(!$.active)return;$.active=!1;for(let W of Z){let Y=K7.get(W);if(!Y?.subscriptions.delete($))continue;if(Y.waiting?.delete($),Y.subscriptions.size>0)continue;K7.delete(W),Y.observer.unobserve(W)}}}function iH(J,Q,$){let Z=null,W=!1,Y=null,X=!1,H=null,U=()=>{if(H)clearTimeout(H);if(H=null,!X)return;X=!1,Q.endWheel()},K=()=>{if(Y)clearTimeout(Y);Y=null,W=!1,Z=null,$?.end()},G=(q)=>{let C=J.getBoundingClientRect(),k="clientX"in q&&typeof q.clientX==="number"?q.clientX:NaN,z="clientY"in q&&typeof q.clientY==="number"?q.clientY:NaN;$?.begin((k-C.left)/C.width,(z-C.top)/C.height)},E=(q)=>{q.preventDefault(),q.stopPropagation()},N=(q)=>{if(E(q),Z!==null)return;if(q.ctrlKey){if(U(),!W)G(q),W=!0;let z=q.deltaMode===1?16:q.deltaMode===2?J.getBoundingClientRect().height:1;if($?.move(-q.deltaY*z/100),Y)clearTimeout(Y);Y=setTimeout(K,180);return}if(W)K();if("momentum"in q&&q.momentum===!0){U();return}let C=J.getBoundingClientRect(),k=uH({width:C.width,height:C.height,deltaX:q.deltaX,deltaY:q.deltaY,deltaMode:q.deltaMode,ctrlKey:q.ctrlKey});if(k&&Q.navigate(k)){if(X=!0,H)clearTimeout(H);H=setTimeout(U,1200)}},F=(q)=>{if(!("scale"in q)||typeof q.scale!=="number"||!Number.isFinite(q.scale)||q.scale<=0)return null;return q.scale},M=(q)=>{E(q),U(),K(),G(q),Z=F(q)??1},R=(q)=>{E(q);let C=F(q);if(Z===null||C===null)return;$?.move(Math.log(C/Z)),Z=C},O=(q)=>{E(q),K()};return J.addEventListener("wheel",N,{passive:!1}),J.addEventListener("gesturestart",M,{passive:!1}),J.addEventListener("gesturechange",R,{passive:!1}),J.addEventListener("gestureend",O,{passive:!1}),{endOrbit:U,cancel(){U(),K()},dispose(){J.removeEventListener("wheel",N),J.removeEventListener("gesturestart",M),J.removeEventListener("gesturechange",R),J.removeEventListener("gestureend",O),U(),K()}}}function AN(J,Q,$){let{viewerRef:Z,interactionRef:W}=$,Y=!1,X=null,H,U=null,K=Q.ownerDocument.defaultView??window,G=()=>{let{width:F,height:M}=Q.getBoundingClientRect();Z.current?.resize(F,M,K.devicePixelRatio)},E=oH(Q,G),N=()=>{if(W.current?.end(),X?.cancel(),Z.current)$.cancelInput?.(Z.current)};return $.onInputCancel(N),K.addEventListener("blur",N),$.load().then((F)=>{if(Y)return;let M=F();Z.current=M,$.onResetReady(M.resetPose);let R=cH({screenPoint:(O,q)=>M.screenPoint(O.x,O.y,q),touch:$.touch,orbit:M.orbit,zoomBy:()=>{},onInteractionActive:M.setInteractionActive});W.current=R,G(),U=$.ready({viewer:M,cancelTrackpad:()=>X?.cancel()}),$.onFrameListener(U.frame),U.frame(),X=iH(J,R,U.pinch),H=window.desktopBridge?.onTrackpadScrollEnd(()=>X?.endOrbit())}).catch(()=>{if(!Y)$.onUnavailable()}),()=>{Y=!0,H?.(),X?.dispose(),U?.dispose?.(),W.current?.end(),W.current=null,$.onInputCancel(null),$.onResetReady(null),$.onFrameListener(null),E(),K.removeEventListener("blur",N),Z.current?.dispose(),Z.current=null}}export{ON as resolveDeviceShape,AN as mountDeviceViewer,VN as createPhoneViewer,IN as createDuoViewer,_N as createDuoPinch,PN as createCanvasFrameSink};
