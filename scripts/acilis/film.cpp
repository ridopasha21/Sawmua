// Limanda tek plan. Dünya koordinatları metre, y yukarı, x yolculuk yönü.
// Her taşıt kendi yerel koordinatında kaplanır ve aynı derinlik tamponuna çizilir.
#include "ortak.h"
#include <array>

struct Vertex { V pos; float cx,cy; signed char nx,ny,nz,mat; };
static_assert(sizeof(Vertex)==24);
constexpr int truck=0, ship=1, plane=2, train=3;
constexpr float road=26, rail=7.55, railZ=-23, portZ=-96;
constexpr float fps=30;
const float velocity[]={22,10,82,33};
vector<Vertex> meshes[4];
vector<unsigned char> logo;
vector<V> plate, image, motion;
int w,h;
// Prototipin gemiye ayrılan ilk karesini zaman başlangıcı olarak koru.
constexpr float leadIn=1.9f;
float timeSec,zoom,bank,shift;
V eye,rightVec,up,viewDir,key;
constexpr V Y{0,1,0};
struct Pixel {float depth=1e6;V norm;int material,vehicle;};
vector<Pixel> buffer, reflected;

// Konum ve bakış açıları aynı eğride. Komşu aralıklarda hız ve ivme süreklidir.
using Pose=array<float,7>; // saniye, x, y, z, yatay açı, yükseliş, yatış
constexpr Pose path[]={
    {-2.4,32,27.48,15.6,.832,.032,-.012},
    {-1.9,44.35,27.87,17.42,.77,.024,-.015},
    {-1.43,53.6,28.14,18.5,.732,.008,-.014},
    {-1.07,60.3,27.42,19.13,.695,-.019,-.006},
    {-.8,66.1,25.76,18.7,.667,-.042,.002},
    {-.52,73.86,22.8,14.2,.665,-.061,.003},
    {-.25,81.6,20.15,6.5,.675,-.066,-.005},
    {0,85,19.2,3.35,.692,-.068,-.012},
    {.7,93.1,17.66,2.8,.699,-.067,-.01},
    {1.38,101.4,15.02,2.1,.706,-.058,-.003},
    {1.98,109.5,12.5,1.2,.718,-.043,.004},
    {2.54,118,10.76,.34,.743,-.019,.008},
    {2.98,127.91,9.65,-.49,.778,.001,.006},
    {3.44,141.85,8.93,-1.56,.821,.022,-.003},
    {3.91,158,7.62,-2.72,.865,.058,-.009},
    {4.21,168.8,7.02,-3.5,.898,.107,-.012},
    {4.53,180.4,7.46,-4.12,.896,.176,-.006},
    {4.98,195.8,10.7,-5,.754,.218,.009},
    {5.36,203.1,14.62,-5.75,.528,.291,.016},
    {5.68,206.8,17.31,-6.22,.49,.36,.014},
    {6.15,209,20,-7,.641,.405,-.002},
    {6.85,211.6,22.2,-7.85,.679,.452,-.006}
};
Pose pose(float t){
    // Doğal kübik spline. Üç köşegenli sistemi her kanalın ikinci türevi için çöz.
    constexpr int N=size(path);
    static const auto second=[]{
        array<Pose,N> d{};
        array<float,N> upper{};
        for(int i=1;i<N-1;i++){
            float l=path[i][0]-path[i-1][0],r=path[i+1][0]-path[i][0];
            float denom=2*(l+r)-l*upper[i-1];
            upper[i]=r/denom;
            for(int k=1;k<7;k++){
                float left=(path[i][k]-path[i-1][k])/l,right=(path[i+1][k]-path[i][k])/r;
                d[i][k]=(6*(right-left)-l*d[i-1][k])/denom;
            }
        }
        for(int i=N-2;i>0;i--)for(int k=1;k<7;k++)d[i][k]-=upper[i]*d[i+1][k];
        return d;
    }();
    int i=0;
    while(i<N-2&&path[i+1][0]<t)++i;
    const auto &b=path[i], &c=path[i+1];
    float dt=c[0]-b[0],u=sat((t-b[0])/dt),v=1-u;
    Pose p{};
    for(int k=1;k<7;k++){
        float bend=(v*v*v-v)*second[i][k]+(u*u*u-u)*second[i+1][k];
        p[k]=mix(b[k],c[k],u)+bend*dt*dt/6;
    }
    return p;
}

V rotatePlane(V v,bool inverse){
    auto rot=[](float& a,float& b,float angle){
        float temp=a*cosf(angle)-b*sinf(angle);
        b=a*sinf(angle)+b*cosf(angle);a=temp;
    };
    float roll=.015-.16*s(4.33,5.73,timeSec);
    if(inverse){rot(v.x,v.y,-.185);rot(v.y,v.z,-roll);}
    else {rot(v.y,v.z,roll);rot(v.x,v.y,.185);}
    return v;
}
V origins[4];
V world(int id,V p){
    return origins[id]+(id==plane?rotatePlane(p,false):p);
}
V local(int id,V p){
    p=p-origins[id];
    return id==plane?rotatePlane(p,true):p;
}
void camera(){
    float t=timeSec;
    origins[truck]={66.8f+22*t,road,0};
    origins[ship]={10*t-14,0,portZ};
    origins[train]={33*t-4.9126f,rail,railZ};
    float flight=t-4.2f;
    origins[plane]={75+82*flight,15+15*flight,-71};
    auto [unused,x,y,z,yaw,pitch,roll]=pose(t);
    eye={x,y,z};bank=roll;
    zoom=(1.32f-.32f*s(4.25,5.56,t))*(h>w?.96f:1.f);
    viewDir=V{-sinf(yaw)*cosf(pitch),sinf(pitch),-cosf(yaw)*cosf(pitch)};
    rightVec=viewDir.cross(Y).unit();
    rightVec=rightVec*cosf(bank)+rightVec.cross(viewDir)*sinf(bank);
    up=rightVec.cross(viewDir);
    key=V{-.76,.39,-.83}.unit();
    shift=.699-yaw;
}
// Deklanşörün açık kaldığı sürede bir yüzey noktasının görüntü düzlemindeki izi.
struct Exposure {
    V cameraPos, horizontal, vertical, axis;
    V location[4];
    void save(){
        cameraPos=eye;horizontal=rightVec*zoom;vertical=up*zoom;axis=viewDir;
        for(int id=0;id<4;id++)location[id]=origins[id];
    }
    V displacement(V ray,float depth,int id,float u,float v)const{
        V q=eye-cameraPos+ray*depth;
        if(id>=0)q=q+location[id]-origins[id];
        float z=q.dot(axis);
        if(z<.1)return {};
        V delta{w*(q.dot(horizontal)/z-u),w*(v-q.dot(vertical)/z),0};
        return delta*min(id>=0?.55f:.84f,(.011f*w)/sqrtf(.00001+delta.dot(delta)));
    }
} exposure;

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
void triangle(vector<Pixel>& dst,V a,V b,V c,V na,V nb,V nc,int m,int id){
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
        if(z<out.depth)out={z,(na*q+nb*u+nc*v).unit(),m,id};
    }
}
bool visible(int id){
    // Lokomotif gemiyi örttüğünde aynı görüş çizgisinin ardında uçak yükselir.
    if(id==truck)return timeSec<.2;
    if(id==ship)return timeSec<4.133f;
    if(id==train)return timeSec>.5;
    return timeSec>=4.222f;
}
void draw(int id,bool mirror){
    if(!visible(id))return;
    const auto& mesh=meshes[id];
    float travel=(timeSec+leadIn)*velocity[id];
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
            p[j]=project(world(id,b));
            if(id==plane)n[j]=rotatePlane(n[j],false);
        }
        triangle(mirror?reflected:buffer,p[0],p[1],p[2],n[0],n[1],n[2],mesh[i].mat,id);
    }
}
// Çevre ışığının vernikte, camda ve fırçalı metaldeki karşılığı.
// Doku koordinatları gövdeye sabit, yol aydınlatması dünyaya sabit.
V surface(int id,V color,V p,V n,V reflection,int m,bool corrugated){

    float u=p.x+.52f*p.z, v=p.y+.13f*p.z;
    float stain=fbm(u*3,v*.72,5,.6);
    float grit=noise(u*47,v*52);
    float rain=noise(u*39,v*1.3)-.5;
    float facing=sat(n.z), front=sat(n.x);
    float street=0, gloss=0;
    if(id==0||id==3){
        float dx=remainderf(p.x+origins[id].x-13,18);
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

        if(id==truck){
            float b=s(2,2.95,p.y);
            color=color+ice*(14*b+13*noise(4*u,1.34*v)) + sun*(17*street*b);
        }
        if(id==plane)color=V{6,18,24}+ice*(11+17*stain+8*s(.3,1.58,p.y));
        if(id==3){
            float b=s(2.35,3.19,p.y);
            color=color*(.63+.29*b)+V{6,16,21}*(.38+b*.87);
            color=color+ice*(7*rain+12*noise(p.z*8,p.y*4));
        }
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

            if(id==3&&m==1)color=color+ice*(26*s(1.38,3.3,p.y)+3);
            if(id==3&&p.x>0&&p.y>.95&&p.y<3.75&&p.z>1.35){
                float seam=abs(remainderf(p.x+.07,1.16));
                float bolt=s(.023,.013,hypotf(seam,abs(remainderf(p.y,.54))));
                color=color+ice*(bolt*37);
                color=color+sun*(15*sat(stain*2)*s(1.82,1.09,p.y));
            }
            if(id==3&&p.y<1&&p.x>0)color=color*(.86+.25*grit)+ice*(10*street);
            if(id==3&&p.y<1.4&&p.x>19.52)color=color*(.54+.16*grit+.34*stain);

            if(id==1&&p.y<6)color=color+ice*(10+11*rain+14*stain);
            if(id==1&&p.y>2.0&&p.y<10.4&&p.z>6.5){
                float dx=remainderf(p.x+.27,13.0);
                color=color+sun*(expf(-sq(dx*.78)-sq((p.y-7.5)*.58))*91);
            }
            if(id==3){
                float gold=s(.054,.028,abs(p.y-1.956f));
                if(p.x>0&&p.y>1.275&&m==1){
                    color=mix(color,sun*(137+38*street),gold);
                    float seam=s(.019,.009,abs(remainderf(p.x-1.1,1.7)));
                    color=color*(1-.34*seam);
                    float x=p.x-16.23;
                    if(abs(x)<.27&&abs(p.y-1.71)<.12){
                        float y=p.y-1.71;
                        color=V{169,136,89}*(.74+.19*grit);
                        if(abs(x)<.245&&abs(y)<.097){
                            color=V{44,60,62};
                            // Döküm hizmet plakası
                            if(abs(x)<.193&&abs(y)<.062){
                                int mask[]={0x7b6f,0x7b6d,0x5bc9,0x6b6d,0x7b6f};
                                int id=clamp(int((x+.193)*12.95),0,4);
                                int col=int((x+.193)*51.81)%4,row=int((.062-y)*40.31);
                                if(col!=3 && ((mask[id]>>(row*3+col))&1))color=V{204,180,121};
                            }
                        }
                    }
                }
                if(p.x>19.22&&p.y<.78&&m==9)
                    color=mix(color,V{181,134,75},s(-.1,.1,sinf((abs(p.z)+p.y*.6)*15)));
            }
        }
    }
    if(id==2&&p.x>7.65&&p.x<8.05){
        float ring=hypotf(p.y+3.15,abs(p.z)-10.3);
        if(ring<1.58)color=ice*(15+6*cosf(32*ring)+4*grit);
    }
    return color;
}
V shade(Pixel pixel,V ray,int x,int y,bool mirror=false){
    int id=pixel.vehicle;
    V p=local(id,eye+ray*pixel.depth), n=pixel.norm;
    if(mirror){p.y=-p.y;ray.y=-ray.y;}
    V v=ray.unit()*-1;
    if(n.dot(v)<0)n=n*-1;
    int m=pixel.material%16;
    constexpr V paint[]={{167,174,171},{19,59,65},{10,17,21},{8,24,36},{80,97,107},
        {225,151,55},{112,54,36},{40,66,79},{146,125,97},{55,67,74},{465,403,312},{230,32,11}};
    if(m==10&&id==1&&p.y<8)return sun*330;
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
    result=surface(id,result,p,n,refl,m,pixel.material>=16);
    result=result*(1-.054*ao);
    float ht=id==1?6.f:1.4f;
    if(id!=2)result=result*(.39+.61*s(0,ht,p.y));
    if(id==ship){

        if(!mirror && p.y<2.6){
            float wash=fbm(p.x*1.86+timeSec*7.6+p.z*.76,p.y*4.8+timeSec,4,.58);
            float x=p.x+.63*abs(p.z);
            float crest=.17+.44*s(35,44,x)+.46*expf(-sq((p.x-44)*.44));
            float spray=s(crest+.44,crest-.28,p.y-wash*1.4f);
            result=mix(result,ice*(159+198*wash),spray*sat(.7+wash));
        }
        float fog=s(1.72,3.6,timeSec)*.11;
        result=mix(result,V{50,73,78}+sun*(31*s(1,0,abs(p.x*.012))),fog);
    }
    float range=pixel.depth/(id==0?21:id==1?160:id==2?99:41);

    if(id==plane && m!=3){
        result=result+ice*(42*s(-.7,.4,n.y)+9);
        if(m==0&&p.x<30&&p.x>-16&&abs(p.z)<3.16&&p.y<0){
            float stripe=s(-1.77,-1.87,p.y+.036*max(0.f,p.x-20));
            result=mix(result,result*V{.48,.68,.72},stripe);
        }
    }
    return mix(result,V{75,111,127},sat(.036*range*range));
}
// Yol çizgisi ve traverslerde deklanşör aralığı boyunca örnekleme.
float stripe(float x,float pitch,float len,float speed){
    float d=abs(remainderf(x,pitch)),b=speed/96;
    return s(len*.5+b,len*.5-b,d);
}
V ground(int id,V ray,float u,float v,int x,int y,V p){
    bool sea=id==ship;
    float speed=velocity[id];
    float X=p.x+origins[id].x,Z=p.z;
    float r=noise(X*1.5,Z*40),g=noise(X*4,Z*123);
    float d=sea?fbm(X*.49,Z*1.46+timeSec,5,.62):(.6*r+.4*g-.5)*.31;
    float b=abs(v), a=abs(Z);
    V bg=sky(u+d*.055,max(.012f,b+.31f*d));
    if(sea)bg=mix(sky(u,.035),bg,s(.01,.18,b))*(.54+.46*s(0,.135,b));
    int dx=clamp(x+int(d*.055*w),0,w-1),dy=clamp(y+int(w*d*.23),0,h-1);
    auto pix=reflected[dy*w+dx];
    if(pix.depth<1e5&&pix.vehicle==id)bg=shade(pix,ray,dx,dy,true);
    if(sea){
        float a1=fbm(p.x*1.22+timeSec*4.8,p.z*3-timeSec*1.4,4,.61);
        float u1=sat((45.3-p.x)/26);
        float d1=abs(a-(7.7-7.55*powf(1-u1,2.03f)+.042f*max(0.f,22-p.x))+.85*d+.31*a1);
        float head=s(45.83,44,p.x)*s(26,42,p.x);
        float foam=s(5.4,.1,d1+3.4*d+1.4*a1)*s(46,44,p.x)*s(-98,-35,p.x)*(.65+1.55*a1);
        foam+=head*s(2.8,.22,d1)*(1.8+3.1*a1);
        foam+=s(4,.3,abs(a-6-.26f*(43-p.x))+d*6)*s(36,17,p.x)*s(-87,-51,p.x)*(.32+2.8*a1);
        V water=V{5,26,32}+bg*(.41+.53*s(.4,.02,b)+d)+ice*(foam*(.5+2*d)*180);
        // Viyadük gölgesi ve suya vuran aralıklı yol ışıkları
        float shore=abs(p.z+portZ-railZ);
        float under=s(9,2,shore);
        float glint=s(.45,0,abs(remainderf(X+3*d,5.6f)));
        return (water+ice*(55*s(.17,.36,d)))*(1-.58*under)+sun*(glint*s(17,3,shore)*(14+28*d));
    }
    float rough=.78+.56*r+.16*g;
    V c=V{7,16,20}+bg*((.14+.34*s(.31,0,b))*rough);
    c=c+ice*((g-.5)*11);
    if(id==0){
        float line=s(.1,.067,abs(a-2.18))*stripe(X,7.5,3.3,speed)+s(.09,.06,abs(a-5.7));
        c=c+V{108,109,93}*(rough*line);
        c=c+ice*(155*s(8,10,p.x)*s(25,9,p.x)*expf(-.46*sq(a-1))*rough);
    }else{
        c=c*(.5+.64*g)+V{41,35,31}*(stripe(X,.72,.31,speed)*s(1.58,1.34,a));
        float track=min(abs(a-.78),abs(a-3.26));
        c=mix(c,V{12,19,21},s(.17,.12,track));
        c=c+V{134,153,158}*s(.086,.047,track);
        c=c+sun*(stripe(X,3,.38,speed)*s(.095,.07,abs(a-3.5))*180);
    }

    float shadow=s(2.6,.7,a)*s(id==0?9:21,id==0?7:18,p.x);
    if(id==train)shadow=1-(1-shadow)*(1-.44*s(2.93,.91,a)*s(20,19,p.x));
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
    if(a.z<1||a.x<-w*.2||a.x>w*1.2||a.y<-h*.2||a.y>h*1.2)return;
    float gate=0;
    float r0=max(1.f,.43f*radius*zoom*w/a.z);
    for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){
        int ix=clamp(int(a.x+x*r0),0,w-1),iy=clamp(int(a.y+y*r0),0,h-1);
        if(buffer[iy*w+ix].depth>a.z-max(1.5f,2*radius))gate+=.04;
    }
    power*=gate;
    if(power<.01)return;
    float r=radius*zoom*w/a.z;
    int l=max(0,int(a.x-6*r)),end=min(w,int(a.x+6*r));
    for(int j=max(0,int(a.y-3*r));j<min(h,int(a.y+3*r));j++)for(int i=l;i<end;i++){
        float x=(i-a.x)/r,y=(j-a.y)/r;
        float q=sq(x)+sq(y);
        float k=expf(-q*12)*2+.63*expf(-q*1.9)+.17*expf(-q*.46)+.13*expf(-x*x*.11-y*y*205);
        image[j*w+i]=image[j*w+i]+tint*(k*power);
    }
}
void lamps(int id){
    if(!visible(id))return;
    auto light=[id](V p,float radius,V tint,float power){lamp(world(id,p),radius,tint,power);};
    for(float side:{-1.f,1.f}){
        if(id==0){
            light({8.33,.96f,side*.82f},.425,ice,153);
            light({8.33,.6f,side*.86f},.22,sun,160);
            for(int j=-2;j<3;j++)light({7.57,3.62f,j*.43f},.105,sun,95);
        }
        if(id==3)light({19.28,1.59f,side*.9f},.66,V{1,.86,.67},129);
    }
    if(id==2){
        light({-12.6,1.4,30.2},2.3,ice,156);
        light({0,3.35,0},2.4,V{1,.12,.03},210*powf(sat(cosf(6*timeSec)),12));
    }
    if(id==0)for(float x:{-6.2f,-3.4f,-.4f,2.6f,4.7f})light({x,1.12,1.24},.16,sun,150);
    if(id==1){
        light({43.5,15.5,0},1.72,V{1,.916,.71},182);
        light({-35.4,27.16,0},.73,V{1,.13,.045},110);
        light({-31,20.6,9.5},.96,V{1,.16,.085},134);
        for(float x:{-26.75f,-13.6f,-.36f,12.84f,25.9f,38.8f})
            light({x,7.71,8.32},.88,V{1,.68,.31},98);
    }
    if(id==3)light({18.32,3.48,0},.54,V{.83,.94,1},125);
}
// Köprü yan kirişi, suya inen ayaklar ve korkuluklar gerçek dünya düzlemlerinde.
V frame(int i,int j){
    float u=float(i-w/2)/w,v=float(h/2-j)/w;
    V ray=viewDir+(rightVec*u+up*v)*(1/zoom);
    float a=(u*cosf(bank)-v*sinf(bank))/zoom, b=ray.y;
    Pixel pix=buffer[j*w+i];
    V c=sky(a,max(0.f,b));
    float depth=pix.depth;
    if(depth<1e5)c=shade(pix,ray,i,j);
    if(b<-.0001){
        for(int id:{truck,train,ship}){
            float k=(origins[id].y-eye.y)/b;
            if(k<=0||k>=depth)continue;
            V p=local(id,eye+ray*k);
            if(id!=ship&&abs(p.z)>(id==truck?5.2:4.2))continue;
            c=ground(id,ray,a,b,i,j,p);
            depth=k;
            if(id==ship)c=mix(c,sky(a,0),s(600,2500,k));
        }
    }
    // Kamera tabliyenin altına indiğinde açıklıktan kesintisiz geçer.
    if(b>.0001&&eye.y<road-1.34){
        float k=(road-1.34-eye.y)/b;
        V p=eye+ray*k;
        if(k<depth&&abs(p.z)<5.2){
            float rib=s(.15,.05,abs(remainderf(p.x,2.8f)));
            float beam=s(.29,.17,abs(remainderf(p.z,1.65f)));
            c=V{4,10,14}+ice*(6+9*rib+6*beam+4*noise(p.x*4,p.z*13));
            depth=k;
        }
    }
    if(ray.z<-.001){
        // Viyadüğün deniz tarafındaki bakım yolu ve beton parapeti.
        float farRail=(railZ-3.74f-eye.z)/ray.z;
        if(farRail>0&&farRail<depth){
            V p=eye+ray*farRail;
            float y=p.y-rail;
            if(y>-.02&&y<.88){
                float seam=s(.036,0,abs(remainderf(p.x,3.2f)));
                c=V{18,32,39}+ice*(8*noise(p.x*4,y*21)+18*s(.78,.85,y)-6*seam);
                depth=farRail;
            }
        }
        for(int id:{truck,train}){
            bool high=id==truck;
            float span=high?5.2:4.2;
            float k=(origins[id].z+span-eye.z)/ray.z;
            if(k<0||k>=depth)continue;
            V p=eye+ray*k;
            float height=p.y-origins[id].y;
            float steel=high?1.34:1.91;
            float col=abs(remainderf(p.x+7,52));
            float baseWidth=1.25+1.13*s(-steel-1,-steel,height);
            float sign=abs(remainderf(p.x,5.6f));
            if(height<0&&p.y>0&&(height>-steel||col<baseWidth)){
                float rim=abs(remainderf(height,.36f));
                float rib=abs(remainderf(p.x,2.8f));
                float r=noise(p.x*2,p.y*8);
                c=V{10,22,28}+ice*(6+8*r);
                if(height>-steel){
                    float flange=s(.12,.04,abs(height+.12))+s(.13,.03,abs(height+steel-.11));
                    float diagonal=abs(remainderf(p.x-height*1.52,2.8f));
                    c=c+ice*(6*s(.037,0,rim)+21*s(.22,.09,rib)+12*s(.11,.04,diagonal)+11*flange);
                    c=c+sun*(31*expf(-sq(sign*.96)-sq((height+.33)*2.9)));
                    c=c+sun*(250*stripe(p.x,5.6,.54,16)*s(.105,.041,abs(height+.27)));
                }else{
                    c=c*(.47+.48*s(-steel,-steel-2,height))*(.72+.5*col/baseWidth);
                    c=c+ice*(16*s(.08,0,abs(p.y-.22f)));
                }
                depth=k;
            }
            if(height>=0&&height<.64){
                float bar=s(.078,.047,abs(height-.54f))+s(.055,.02,abs(height-.29f));
                float post=stripe(p.x,2.8,.125,16);
                V fence=V{26,45,51}+ice*(47*s(.54,.62,height))+sun*(48*post);
                c=mix(c,fence,max(post,bar));
            }
        }
    }
    if(timeSec<-.78&&ray.z<0){
        float k=(1.36-eye.z)/ray.z;
        V p=local(truck,eye+ray*k);
        if(k>0&&k<depth&&p.y>.015&&p.y<1.14){
            float mist=0;
            for(float hub:{-6.97f,-5.66f,-4.35f,3.15f,6.85f}){
                float dx=hub-p.x;
                if(dx>0)mist+=s(.11,.83,dx)*expf(-dx*.68-sq((p.y-.11-.12*dx)/(.11+.12*dx)));
            }
            if(mist>.01)c=c+ice*(mist*(23+21*noise(p.x*3+timeSec*6,p.y*16)+13*hash2(i,j)));
        }
    }
    motion[j*w+i]=exposure.displacement(ray,depth,depth==pix.depth&&depth<1e5?pix.vehicle:-1,u,v);
    motion[j*w+i].z=1/max(1.f,depth);
    return c+sun*(s(.09,0,abs(b))*.09*min(255.f,sky(a,.045).x));
}
// Hızlı geçen kiriş ve raylarda daha fazla örnek, odaktaki araçta daha az.
void shutter(){
    vector<V> result(w*h);
    #pragma omp parallel for
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        int k=j*w+i;
        V d=motion[k];
        int taps=clamp(int(sqrtf(d.dot(d))+.4f),0,10);
        V sum=image[k];
        for(int n=1;n<=taps;n++)for(int sign:{-1,1}){
            float t=float(sign*n)/taps;
            float x=clamp(i+t*d.x,0.f,w-1.001f),y=clamp(j+t*d.y,0.f,h-1.001f);
            const V* p=image.data()+int(y)*w+int(x);
            sum=sum+mix(mix(p[0],p[1],x-int(x)),mix(p[w],p[w+1],x-int(x)),y-int(y));
        }
        result[k]=sum*(1.f/(2*taps+1));
    }
    image.swap(result);
}
// Yörünge ufku, üst atmosfer ve gece tarafındaki ışık kümeleri.
V orbit(int i,int j){
    float x=float(i-w/2)/w, y=float(h/2-j)/w;
    float q=1-expf(-max(0.f,timeSec-5.84f)*2.6), lift=.182+.12*(1-q);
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

// İki mesafe arasındaki netlik değişimi. Yakındaki nesnelerin ışığının
// arka düzlemi boyamaması için mercek örneklerini derinliğe göre ayır.
void pullFocus(){
    float inv=mix(.0076f,1.f/(37.f-9.f*s(2.09,4.36,timeSec)),s(1.42,2.98,timeSec));
    inv=mix(1.f/21.f,inv,s(-1.05,-.38,timeSec));
    inv=mix(inv,1.f/84.f,s(4.23,4.81,timeSec));
    constexpr int count=15;
    V disk[count];
    for(int j=0;j<count;j++){
        float r=sqrtf((j+.5f)/count), angle=j*2.399963f;
        disk[j]={r*cosf(angle),r*sinf(angle),0};
    }
    vector<V> out(w*h);
    #pragma omp parallel for
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){
        int k=j*w+i;
        float z=motion[k].z;
        float r=min(.0037f*w,w*.091f*max(0.f,abs(z-inv)-.0036f));
        if(r<.37){out[k]=image[k];continue;}
        V sum=image[k];
        float weight=1;
        for(V d:disk){
            float x=clamp(i+r*d.x,0.f,w-1.001f),y=clamp(j+r*d.y,0.f,h-1.001f);
            int u=int(x),v=int(y),kk=v*w+u;
            if(motion[kk].z-z>.012)continue;
            const V *p=image.data()+kk;
            sum=sum+mix(mix(p[0],p[1],x-u),mix(p[w],p[w+1],x-u),y-v);
            weight+=1;
        }
        out[k]=mix(image[k],sum*(1.f/weight),s(.37,.92,r));
    }
    image.swap(out);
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
        float g=hash2(i,j+int((timeSec+leadIn)*fps+.5f)*h)-.5;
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
int main(int argc,char**argv){
    if(argc!=5){fprintf(stderr,"film en boy ilkKare sonKare\n");return 1;}
    w=atoi(argv[1]);h=atoi(argv[2]);
    if(w<16||h<16||w>4096||h>4096)return 1;
    readFile("sky0",plate);
    readFile("logo.gray",logo);
    if(plate.size()!=sw*sh||logo.size()!=1432*256)return 1;
    for(int id:{truck,ship,train,plane}){
        readFile("model"+to_string(id),meshes[id]);
        if(meshes[id].size()%3!=0)return 1;
    }
    image.resize(w*h);motion.resize(w*h);
    for(int f=atoi(argv[3]);f<=atoi(argv[4]);f++){
        timeSec=(f+.21f)/fps-leadIn;
        camera();
        exposure.save();
        timeSec=f/fps-leadIn;
        camera();
        float end=s(5.65,6.27,timeSec);
        if(end<1){
            buffer.assign(w*h,{});reflected.assign(w*h,{});
            for(int id:{truck,ship,train,plane}){
                draw(id,false);
                if(id!=plane)draw(id,true);
            }
            #pragma omp parallel for
            for(int j=0;j<h;j++)for(int i=0;i<w;i++)image[j*w+i]=frame(i,j);
            for(int id:{truck,ship,train,plane})lamps(id);
            shutter();pullFocus();
        }
        if(end>0){
            shift=0;
            #pragma omp parallel for
            for(int j=0;j<h;j++)for(int i=0;i<w;i++)
                {
                    // Uçak kadrajdan çıkarken arkasında ufuk belirir.
                    int k=j*w+i;
                    float fade=end;
                    if(end<1&&buffer[k].vehicle==plane&&buffer[k].depth<1e5)
                        fade=s(6.16,6.27,timeSec);
                    image[k]=mix(image[k],orbit(i,j),fade);
                }
        }
        finish();
    }
}
