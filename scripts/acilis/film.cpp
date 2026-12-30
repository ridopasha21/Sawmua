// Çevrimdışı perspektif çizici. Nesne uzayı metre, y yukarı, x yolculuk yönü.
// Her çekimde kamera yükle birlikte gider. Dünya, teker ve raylar ters yönde akar.
#include "ortak.h"

struct Vertex { V pos; float cx,cy; signed char nx,ny,nz,mat; };
static_assert(sizeof(Vertex)==24);
vector<Vertex> mesh;
vector<unsigned char> logo;
vector<V> plate, image;
int w,h,id;
float timeSec, t, travel, speed, zoom, bank, shift;
V eye, rightVec, up, viewDir, key;
constexpr V Y{0,1,0};
struct Pixel {float depth=1e6;V norm;int material;};
vector<Pixel> buffer, reflected;

void camera(){
    // Ayrı lensler ve takip mesafeleri. Lokomotiften sonra yükün yanına doğru kay.
    float yaw=0, dist=0, lift=0, focus=0, aim=0;
    float mobile=h>w;
    switch(id){
    case 0:
        speed=21; yaw=.99-.45*t; dist=14+6*t; lift=.84+1.4*t;
        focus=3.5-2.8*t; aim=2.1; zoom=1.01; bank=-.027*(1-t);
        shift=(t-.5)*.20; break;
    case 1:
        speed=10; yaw=.66-.22*t; dist=148-34*t; lift=26-18*t;
        focus=6-4*t; aim=9; zoom=1.01; bank=.021*t;
        shift=-.06+.17*t; break;
    case 2:
        speed=191; yaw=.52+.34*t; dist=82-10*t; lift=9-15*t;
        focus=2+11*t; aim=1; zoom=1.04; bank=-.12+.23*t;
        shift=.124-.22*t; break;
    default:
        speed=32; yaw=.94-.76*t; dist=30-13*t; lift=1.3+2.1*t;
        focus=14-22*t*t; aim=2.4; zoom=.96; bank=.013;
        shift=-.13+.32*t;
    }
    zoom*=1-.038*mobile;
    travel=timeSec*speed;
    eye={focus+dist*sinf(yaw),lift,dist*cosf(yaw)};
    viewDir=(V{focus,aim,0}-eye).unit();
    rightVec=viewDir.cross(Y).unit();
    rightVec=rightVec*cosf(bank)+rightVec.cross(viewDir)*sinf(bank);
    up=rightVec.cross(viewDir);
    key=(rightVec*(id==2?.48f:-.56f)+viewDir+Y*.46).unit();
}
V project(V p){
    V r=p-eye;
    float z=r.dot(viewDir),k=w*zoom/z;
    return {.5f*w+k*r.dot(rightVec),.5f*h-k*r.dot(up),z};
}
V sky(float u,float v){
    float i=clamp((u+shift)*res+sw/2,0.f,float(sw-2));
    float j=clamp(sh/2-v*res,0.f,float(sh-2));
    const V* p=plate.data()+int(i)+int(j)*sw;
    return mix(mix(p[0],p[1],i-int(i)),mix(p[sw],p[sw+1],i-int(i)),j-int(j));
}
void triangle(vector<Pixel>& dst,V a,V b,V c,V na,V nb,V nc,int m){
    if(min({a.z,b.z,c.z})<.15)return;
    int l=max(0,int(min({a.x,b.x,c.x}))),r=min(w-1,int(max({a.x,b.x,c.x})));
    int top=max(0,int(min({a.y,b.y,c.y}))),bot=min(h-1,int(max({a.y,b.y,c.y})));
    float det=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);
    if(abs(det)<1e-6)return;
    for(int y=top;y<=bot;y++)for(int x=l;x<=r;x++){
        float u=((x-a.x)*(c.y-a.y)-(y-a.y)*(c.x-a.x))/det;
        float v=((y-a.y)*(b.x-a.x)-(x-a.x)*(b.y-a.y))/det;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        float q=(1-u-v)/a.z;u/=b.z;v/=c.z;
        float z=1/(q+u+v);
        Pixel& out=dst[y*w+x];
        if(z<out.depth)out={z,(na*q+nb*u+nc*v).unit(),m};
    }
}
void draw(bool mirror){
    for(size_t i=0;i<mesh.size();i+=3){
        V p[3],n[3];
        for(int j=0;j<3;j++){
            auto a=mesh[i+j];V b=a.pos;
            n[j]={float(a.nx),float(a.ny),float(a.nz)};
            if(a.cx<9999){
                float angle=-travel/a.cy,cs=cosf(angle),sn=sinf(angle);
                auto rot=[&](V v){return V{v.x*cs-v.y*sn,v.x*sn+v.y*cs,v.z};};
                V o{a.cx,a.cy,0};b=rot(b-o)+o;n[j]=rot(n[j]);
            }
            if(mirror)b.y=-b.y;
            p[j]=project(b);
        }
        triangle(mirror?reflected:buffer,p[0],p[1],p[2],n[0],n[1],n[2],mesh[i].mat);
    }
}
// Çevre ışığının vernikte, camda ve fırçalı metaldeki karşılığı.
// Doku koordinatları gövdeye sabit, yol aydınlatması dünyaya sabit.
V surface(V color,V p,V n,V reflection,int m,bool corrugated){
    float u=p.x+.52f*p.z, v=p.y+.13f*p.z;
    float stain=fbm(u*3,v*.72,5,.6);
    float grit=noise(u*47,v*52);
    float rain=noise(u*39,v*1.3)-.5;
    float facing=sat(n.z), front=sat(n.x);
    float street=0, gloss=0;
    if(id==0||id==3){
        float dx=remainderf(p.x+travel-13,18);
        street=expf(-sq(dx*.23));
        gloss=expf(-sq((dx+reflection.x*4)*.74))*sat(reflection.y+.6);
    }
    if(corrugated){
        float bottom=id==0?1.26:id==3?1.2:7.4;
        float dy=remainderf(p.y-bottom,2.9);
        float edge=s(.36,.04,abs(dy));
        float rust=s(.09,.39,stain+.46*rain+.24*edge);
        color=color*(.91+stain*.34+rain*.15-.47*edge-.36*rust);
        color=color+sun*(street*(21+7*n.x)+gloss*44+18*rust);
    }else if(m==3){
        // Camda koyu iç mekân, gökyüzü ve yatay ufuk yansıması
        float r=reflection.y;
        color=V{6,14,19}+color*.21+ice*(13+43*s(-.08,.73,r)+9*stain);
        color=color+V{80,68,57}*expf(-sq((r-.085)*16))*s(.3,.8,n.x);
        color=color+sun*(gloss*85+8*street);
    }else{
        float spec=m==4?1:m==2?.07:.54;
        float rim=expf(-sq(12*(reflection.y-.32)));
        float upLight=sat(.38+.62*n.y);
        color=color*(1+.19*stain+.09*(grit-.5)+.065*rain);
        color=color+ice*(spec*(36*rim+21*upLight));
        color=color+V{1,.82,.57}*(street*(m==2?7:47)*(.48+.52*upLight)+gloss*131*spec);
        if(id==0&&p.x>5.85&&m==0){
            // Kabin sacının pres çizgileri, kapı eşiği ve boyalı tampon.
            float a=p.y-.038*(p.x-6.6);
            for(float h:{1.32f,1.86f,3.12f,3.41f}){
                float d=a-h;
                color=color+ice*(facing*23*(s(.034,0,abs(d))-.84*s(.025,0,abs(d+.024))));
            }
            color=color*(.73+.27*s(.86,2.18,p.y+stain));
            if(p.y<1.25&&front>.5)color=color*(.88+.12*cosf(18*p.y));
            if(p.x<6.54&&facing>.8)color=color*(.98+.02*cosf(p.x*38));
        }
        if(id==0&&p.y<.96&&p.z>.84){
            for(float x:{-6.97f,-5.66f,-4.35f,3.15f,6.85f}){
                float r=hypotf(p.x-x,p.y-.52);
                if(r>.315&&r<.52&&m==2){
                    color=V{9,13,15}+ice*((8+3*sinf(r*189))*(.4+p.y)+5*grit+12*street);
                    color=color+ice*(15*s(.019,0,abs(r-.469)));
                }
                // 180 derecelik obtüratörde jant deliklerinin açısal izi
                if(r<.31&&r>.091){
                    float k=sin(92*r);
                    color=mix(color,ice*(52+19*k+56*street+13*cosf(p.x*7)),.68);
                }
            }
        }
        if(id==2&&m==0){
            // Perçinli alüminyum paneller ve gövde boyunca geniş gök yansıması
            float seam=abs(remainderf(p.x,2.65));
            color=color*(1-.18*s(.048,0,seam)+.065*hash2(int(floorf(p.x/2.65)),1));
            color=color+sun*(49*expf(-sq((n.y-.68)*7))+19*s(.52,.99,n.y));
        }
        if(id==1||id==3){
            float plate=abs(remainderf(p.x,id==1?4.1:1.7));
            color=color*(1-.29*s(.056,.01,plate)-.17*s(.12,.4,.35*rain+stain));
            if(id==3&&m==1)color=color+ice*(17*s(1.8,3.6,p.y));
            if(id==1&&p.y<6)color=color+ice*(10+11*rain+14*stain);
        }
    }
    if(id==2&&p.x>7.65&&p.x<8.05){
        float ring=hypotf(p.y+3.15,abs(p.z)-10.3);
        if(ring<1.58)color=ice*(15+6*cosf(32*ring)+4*grit);
    }
    return color;
}
V shade(Pixel pixel,V ray,int x,int y,bool mirror=false){
    V p=eye+ray*pixel.depth, n=pixel.norm;
    if(mirror){p.y=-p.y;ray.y=-ray.y;}
    V v=ray.unit()*-1;
    if(n.dot(v)<0)n=n*-1;
    int m=pixel.material%16;
    constexpr V paint[]={{167,174,171},{19,59,65},{10,17,21},{8,24,36},{80,97,107},
        {225,151,55},{112,54,36},{40,66,79},{146,125,97},{55,67,74},{465,403,312},{230,32,11}};
    if(m==10)return (id==0&&p.x<6)?sun*420:ice*780+white*230;
    if(m==11)return paint[m];
    float ribs=1;
    if(pixel.material>=16){
        float side=abs(n.z)>.5, a=side?p.x:p.z;
        float d=sinf(a*20);
        ribs=.57+.43*s(-.6,.3,d);
        n=(n+(side?V{1,0,0}:V{0,0,1})*(.57*cosf(a*20))).unit();
    }
    float ao=0;
    if(!mirror){
        // Yakın yüzeyler arasındaki temas gölgeleri
        for(int i=1;i<=16;i++){
            float k=.000064*w*i*i;
            int xx=x+int(k*cosf(2.4f*i)),yy=y+int(k*sinf(2.4f*i));
            if(xx<0||xx>=w||yy<0||yy>=h)continue;
            float d=(pixel.depth-buffer[yy*w+xx].depth)*w/pixel.depth;
            ao+=s(.24,1.4,d)*s(4*k+3,0,d);
        }
    }
    float ambient=.52+.4*n.y;
    float rim=powf(sat(1-n.dot(v)),3);
    float light=sat(n.dot(key));
    V refl=n*(2*n.dot(v))-v;
    float smoothness=m==3?1:m==4?.8:m==2?.06:.24;
    float fresnel=smoothness*(.25+.75*rim);
    float hl=powf(sat(key.dot(refl)),m==3?130:36);
    V env=sky((refl.dot(rightVec))*.56,max(.034f,.38f*abs(refl.y)));
    // Kabin kapısını panelin eğrisinde izle.
    if(id==0&&m==0&&p.z>1.09&&p.x>6.65&&p.x<7.69){
        float seam=abs(p.y-3.04f+.044f*(p.x-6.65f));
        if(p.x>7.62&&p.y>1.76&&p.y<3.0)seam=min(seam,abs(p.x-7.68f-.29f*(3.04f-p.y)));
        ribs=ribs*(1-.71*s(.017,.007,seam));
    }
    if(m==3)env=env+V{67,101,119}*s(0,1,refl.y+.21*noise(p.x,p.y));
    V base=paint[m]*(V{.64,.9,1.05}*ambient+sun*(1.27*light));
    // Aynı yük işareti konteynerin sacında ve kapalı uçak kapısında.
    if(m==5)base=paint[m]*(.52+.39*ambient+.37*light+.17*s(0,4,p.y));
    if((m==5||id==2)&&p.z>0){
        float center=id==0?-.95f:id==1?6.4f:id==2?13.6f:-8.6f;
        float mid=id==0?2.71f:id==1?14.15f:id==2?0.f:2.65f;
        float width=id==2?10:6.2f;
        float u=.5+(p.x-center)/width, v=.5-(p.y-mid)*5.594/width;
        if(u>0&&u<1&&v>0&&v<1){
            float ink=logo[int(v*256)*1432+int(u*1432)]/255.f;
            base=mix(base,id==2?V{239,182,84}:V{24,42,42},ink);
        }
    }
    if(id==0&&m==0)base=base*(1.07+.27*s(.8,3.8,p.y));
    V result=(base*ribs+env*fresnel+sun*((440*smoothness+130)*hl+68*rim*light));
    result=surface(result,p,n,refl,m,pixel.material>=16);
    result=result*(1-.054*ao);
    float ht=id==1?6.f:1.4f;
    if(id!=2)result=result*(.39+.61*s(0,ht,p.y));
    float range=pixel.depth/(id==0?21:id==1?160:id==2?99:41);
    return mix(result,V{75,111,127},sat(.036*range*range));
}
// Yol çizgisi ve traverslerde deklanşör aralığı boyunca örnekleme.
float stripe(float x,float pitch,float len){
    float d=abs(remainderf(x,pitch)),b=speed/96;
    return s(len*.5+b,len*.5-b,d);
}
V ground(V ray,float u,float v,int x,int y){
    bool sea=id==1;
    float z=-eye.y/ray.y;
    V p=eye+ray*z;
    float X=p.x+travel,Z=p.z;
    float r=noise(X*1.5,Z*40),g=noise(X*4,Z*123);
    float d=sea?fbm(X*.49,Z*1.46+timeSec,5,.62):(.6*r+.4*g-.5)*.31;
    float b=abs(v), a=abs(Z);
    V bg=sky(u+d*.055,max(.012f,b+.31f*d));
    if(sea)bg=mix(sky(u,.035),bg,s(.01,.18,b))*(.54+.46*s(0,.135,b));
    int dx=clamp(x+int(d*.055*w),0,w-1),dy=clamp(y+int(w*d*.23),0,h-1);
    auto pix=reflected[dy*w+dx];
    if(pix.depth<1e5)bg=shade(pix,ray,dx,dy,true);
    if(sea){
        float wake=abs(a-8+(p.x>20?.008*sq(p.x-20):0)-.09*max(0.f,12-p.x));
        float foam=s(4.7,.1,wake+5*d)*s(49,43,p.x)*s(-98,-35,p.x);
        V water=V{5,26,32}+bg*(.41+.53*s(.4,.02,b)+d)+ice*(foam*(.5+2*d)*180);
        return water+ice*(55*s(.17,.36,d));
    }
    float rough=.78+.56*r+.16*g;
    V c=V{7,16,20}+bg*((.14+.34*s(.31,0,b))*rough);
    c=c+ice*((g-.5)*11);
    if(id==0){
        float line=s(.1,.067,abs(a-2.18))*stripe(X,7.5,3.3)+s(.09,.06,abs(a-5.7));
        c=c+V{108,109,93}*(rough*line);
        c=c+ice*(155*s(8,10,p.x)*s(25,9,p.x)*expf(-.46*sq(a-1))*rough);
    }else{
        c=c*(.5+.64*g)+V{41,35,31}*(stripe(X,.72,.31)*s(1.58,1.34,a));
        float track=min(abs(a-.78),abs(a-3.26));
        c=mix(c,V{12,19,21},s(.17,.12,track));
        c=c+V{134,153,158}*s(.086,.047,track);
        c=c+sun*(stripe(X,3,.38)*s(.095,.07,abs(a-3.5))*180);
    }
    float shadow=s(2.6,.7,a)*s(id==0?9:21,id==0?7:18,p.x);
    if(id==3){
        float grain=hash2(int(X*4),int(Z*24));
        c=c*(.54+.66*grain)+ice*(grain*19);
    }
    if(id==0)for(float hub:{-6.97f,-5.66f,-4.35f,3.15f,6.85f})
        c=c*(1-.88*expf(-sq(p.x-hub)*4-sq(a-1)*9));
    return c*(1-.79*shadow);
}
// Sis içindeki ışık saçılması ve optik haleler
void lamp(V p,float radius,V tint,float power){
    V a=project(p);
    if(a.z<1)return;
    float r=radius*zoom*w/a.z;
    int l=max(0,int(a.x-6*r)),end=min(w,int(a.x+6*r));
    for(int j=max(0,int(a.y-3*r));j<min(h,int(a.y+3*r));j++)for(int i=l;i<end;i++){
        float x=(i-a.x)/r,y=(j-a.y)/r;
        float q=sq(x)+sq(y);
        float k=expf(-q*12)*2+.63*expf(-q*1.9)+.17*expf(-q*.46)+.13*expf(-x*x*.11-y*y*205);
        image[j*w+i]=image[j*w+i]+tint*(k*power);
    }
}
void lamps(){
    for(float side:{-1.f,1.f}){
        if(id==0){
            lamp({8.33,.96f,side*.82f},.48,ice,206);
            lamp({8.33,.6f,side*.86f},.22,sun,160);
            for(int j=-2;j<3;j++)lamp({7.57,3.62f,j*.43f},.105,sun,95);
        }
        if(id==3)lamp({19.28,1.59f,side*.9f},.83,sun,245);
    }
    if(id==2){
        lamp({-12.6,1.4,30.2},2.3,ice,156);
        lamp({0,3.35,0},2.4,V{1,.12,.03},210*powf(sat(cosf(6*timeSec)),12));
    }
    if(id==0)for(float x:{-6.2f,-3.4f,-.4f,2.6f,4.7f})lamp({x,1.12,1.24},.16,sun,150);
    if(id==3)lamp({18.32,3.48,0},.75,ice,175);
}
V frame(int i,int j){
    float u=float(i-w/2)/w,v=float(h/2-j)/w;
    V ray=viewDir+(rightVec*u+up*v)*(1/zoom);
    float a=u*cosf(bank)-v*sinf(bank), b=ray.y*zoom;
    Pixel pix=buffer[j*w+i];
    V c;
    if(pix.depth<1e5)c=shade(pix,ray,i,j);
    else if(id==2||b>=0)c=sky(a,b);
    else c=ground(ray,a,b,i,j);
    // Uzak yol kenarındaki çift çelik korkuluk ve geri yansıtıcılar.
    if((id==0||id==3)&&ray.z<0){
        float k=(-6-eye.z)/ray.z, height=eye.y+ray.y*k;
        float x=eye.x+ray.x*k+travel;
        if(k<pix.depth&&height>.02&&height<.89){
            float pole=stripe(x,4,.2);
            if(height>.47){
                c=V{17,30,35}+ice*(23*sq(cosf(height*15)))+sun*(19*expf(-sq((a+shift+.29)*6)));
                c=c+sun*(480*pole*s(.12,.04,abs(height-.78)));
            }else c=mix(c,V{12,22,26},pole);
        }
    }
    // Lastiğin arkasında yere yakın kalan ince su zerreleri
    if(id==0&&ray.z<0){
        float k=(1.36-eye.z)/ray.z;
        V p=eye+ray*k;
        if(k<pix.depth&&p.y>.015&&p.y<1.14){
            float mist=0;
            for(float hub:{-6.97f,-5.66f,-4.35f,3.15f,6.85f}){
                float dx=hub-p.x;
                mist+=s(.11,.83,dx)*expf(-dx*.68-sq((p.y-.11-.12*dx)/(.11+.12*abs(dx))));
            }
            if(mist>.01)c=c+ice*(mist*(23+21*noise(p.x*3+timeSec*6,p.y*16)+13*hash2(i,j)));
        }
    }
    if(id!=2)c=c+sun*(s(.09,0,abs(b))*.09*min(255.f,sky(a,.045).x));
    // Ön planda hızla geçen köprü ayağı, denizden yükselirken sis.
    if((id==0&&t>.84)||(id==3&&t<.16)){
        float delta=id==0?1-t:t;
        float x=u-(id==0?1:-1)*(delta*7);
        c=mix(c,V{4,13,18}+ice*(8+5*cosf(x*28)),s(.71,.46,abs(x)));
    }
    if((id==1&&t>.81)||(id==2&&(t<.19||t>.84))){
        float delta=t>.5?1-t:t;
        float f=noise(6*u+delta*8,5*v)*.075;
        float m=s(.15,.016,delta+f-.039);
        c=mix(c,id==2&&t>.5?V{9,20,27}:V{183,183,166}+ice*(f*640),.89*m);
    }
    if(id==1&&t<.12)c=mix(V{7,16,22},c,s(-.02,.097,t+.064*u));
    return c;
}
// Yörünge ufku, üst atmosfer ve gece tarafındaki ışık kümeleri.
V orbit(int i,int j){
    float x=float(i-w/2)/w, y=float(h/2-j)/w;
    float q=1-expf(-timeSec*2.6), lift=.182+.12*(1-q);
    float r=2.1, d=y+lift+r-sqrtf(r*r-x*x);
    float a=x-.18+.055*q;
    V c=sky(x-.16,.55+y*.36)*.44+V{5,19,24}+V{17,41,42}*expf(-4*(x*x+y*y));
    if(d<0){
        float u=x*18+q, v=sqrtf(-d)*54;
        float land=fbm(u,v,6,.62);
        float light=s(.025,.32,land)*powf(hash2(int(u*60),int(v*58)),9);
        c=V{4,11,16}+ice*(13*(.5+land))+sun*(345*light*expf(d*14));
    }
    c=c+ice*((22*expf(-abs(d)*20)+88*expf(-abs(d)*370))*expf(-abs(x)*2));
    c=c+sun*(265*expf(-abs(a)*13-abs(d)*52)+235*expf(-abs(a)*4-abs(d)*480));
    return c;
}
void finish(){
    // Parlak noktaların ışığını çevreye dağıt. Tüm hesaplar tam boy kare dışında.
    int scale=8, ww=(w+7)/8,hh=(h+7)/8;
    vector<V> glow(ww*hh),tmp(ww*hh);
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        V c=image[j*w+i];
        int k=(j/scale)*ww+i/scale;
        glow[k]=glow[k]+c*(s(105,247,c.dot({.3,.6,.1}))/64);
    }
    for(int step:{1,ww,1,ww}) {
        for(int i=0;i<ww*hh;i++){
            V sum;
            for(int j=-3;j<=3;j++)sum=sum+glow[clamp(i+step*j,0,ww*hh-1)]*(4-abs(j));
            tmp[i]=sum*.0625;
        }
        glow.swap(tmp);
    }
    vector<unsigned char> out(w*h*3);
    #pragma omp parallel for
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        float x=i/8.f,y=j/8.f;
        int l=min(ww-2,int(x)),m=min(hh-2,int(y));
        const V* p=glow.data()+m*ww+l;
        V b=mix(mix(p[0],p[1],x-l),mix(p[ww],p[ww+1],x-l),y-m);
        float edge=sq(float(i)/w-.5)+sq(float(j)/h-.5);
        float g=hash2(i,j+int(timeSec*24)*h)-.5;
        V c=(image[j*w+i]+b*.32)*(1.08-.98*edge);
        auto film=[&](float q){
            q=q>177?177+78*(1-expf((177-q)/78)):q;
            return clamp(q+g*4,0.f,255.f);
        };
        int k=(j*w+i)*3;
        out[k]=film(c.x);out[k+1]=film(c.y);out[k+2]=film(c.z);
    }
    fwrite(out.data(),1,out.size(),stdout);
}
#ifndef SAWMUA_AKTARMA
int main(int argc,char**argv){
    if(argc!=6){fprintf(stderr,"film en boy sahne ilkKare sonKare\n");return 1;}
    w=atoi(argv[1]);h=atoi(argv[2]);id=atoi(argv[3]);
    if(w<16||h<16||w>4096||h>4096||id<0||id>4)return 1;
    readFile("sky"+to_string(id==4?0:id),plate);
    readFile("logo.gray",logo);
    if(id<4)readFile("model"+to_string(id),mesh);
    if(plate.size()!=sw*sh||logo.size()!=1432*256||mesh.size()%3!=0)return 1;
    image.resize(w*h);
    for(int f=atoi(argv[4]);f<=atoi(argv[5]);f++){
        t=f/31.f;timeSec=f/24.f;
        if(id==4){
            #pragma omp parallel for
            for(int j=0;j<h;j++)for(int i=0;i<w;i++)image[j*w+i]=orbit(i,j);
            finish();
            continue;
        }
        camera();
        buffer.assign(w*h,{});draw(false);
        if(id!=2){reflected.assign(w*h,{});draw(true);}
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++)image[j*w+i]=frame(i,j);
        if((id!=0||t<.92)&&(id!=3||t>.068)&&(id!=2||t<.95))lamps();
        if(id==3&&f>25){
            #pragma omp parallel for
            for(int j=0;j<h;j++)for(int i=0;i<w;i++){
                float y=float(j)/h;
                image[j*w+i]=mix(image[j*w+i],V{12,26,32},s(25,31,f+1.4*y));
            }
        }
        finish();
    }
    return 0;
}
#endif
