// Tek liman dünyası, tek kamera yolu: eski projenin ölçülü modelleri ve çizicisi.
// Çekimler arasında model/ufuk değiştirilmez; bütün taşıtlar aynı derinlik tamponunda.
#define SAWMUA_AKTARMA
#include "film.cpp"
#include <array>
using namespace std;
array<vector<Vertex>,4> models;
array<V,4> pos;
constexpr int FPS=30, LAST=221;
constexpr float dt=0.95f;
struct Shot {V e,p;float z;};
// Yatay ve dikey kurguda aynı zaman çizgisi ve aynı nesneler.
// Konumlar, her yeni aracın sağdan girip öncekinin soldan çıkacağı kesişimleri
// oluşturur. Hiçbir taşıt gizlenmez veya bir anda eklenmez.
const Shot wide[]={
 {{11,19.6,31},{0,16.1,13},1.02},
 {{23,26,44},{24,13,-8},.70},
 {{97,25,31},{105,10,-45},.65},
 {{162,24,20},{159,9,-62},.65},
 {{256,16,-33},{258,11,-75},.79},
 {{345,30,-34},{356,24,-103},.73},
 {{372,50,-34},{370,43,-103},.81},
 {{388,74,-30},{382,174,-103},.79},
 {{401,91,-28},{402,228,-103},.77}
};
const Shot portrait[]={
 {{10,19,29},{0,16.1,13},.93},
 {{23,26,43},{24,13,-8},.67},
 {{97,25,31},{105,10,-45},.66},
 {{162,24,20},{159,9,-62},.64},
 {{256,16,-33},{258,11,-75},.79},
 {{345,30,-34},{356,24,-103},.72},
 {{372,50,-34},{370,43,-103},.81},
 {{388,74,-30},{382,174,-103},.78},
 {{401,91,-28},{402,228,-103},.76}
};
V spline(V a,V b,V c,V d,float u){
    // Catmull-Rom: ortak teğetler, anahtar karede hız sıçraması yok.
    return (b*2+(c-a)*u+(a*2-b*5+c*4-d)*u*u+(b*3-a-c*3+d)*u*u*u)*.5f;
}
float spl(float a,float b,float c,float d,float u){return spline({a,0,0},{b,0,0},{c,0,0},{d,0,0},u).x;}
void cameraRelay(float sec){
    float q=clamp(sec/dt,0.f,7.999f);int i=int(q);float u=q-i;
    const Shot* k=h>w?portrait:wide;
    const Shot &a=k[max(0,i-1)],&b=k[i],&c=k[i+1],&d=k[min(i+2,8)];
    eye=spline(a.e,b.e,c.e,d.e,u);
    V aim=spline(a.p,b.p,c.p,d.p,u);
    viewDir=(aim-eye).unit();
    rightVec=viewDir.cross(Y).unit();up=rightVec.cross(viewDir);
    zoom=spl(a.z,b.z,c.z,d.z,u);
    key=V{-0.55f,.48f,-.68f}.unit();bank=0;shift=0;
    pos={V{sec*8,14,13},V{100+sec*3.6f,0,-45},
         V{290+sec*14,10+1.05f*sec*sec,-110+1.7f*sec},V{221+sec*10,3.1,-75}};
}
V skyWorld(V r){
    float az=atan2f(r.x,-r.z), el=atan2f(r.y,hypotf(r.x,r.z));
    return sky(az*.55f,el*.60f);
}
void face(V a,V b,V c,V d,V n,int m){
    V pa=project(a),pb=project(b),pc=project(c),pd=project(d);
    triangle(buffer,pa,pb,pc,n,n,n,m);triangle(buffer,pa,pc,pd,n,n,n,m);
}
void box(V a,V b,int m){
    if(b.x<eye.x-140 || a.x>eye.x+180 || b.z<eye.z-200 || a.z>eye.z+30)return;
    V A{a.x,a.y,a.z},B{b.x,a.y,a.z},C{b.x,b.y,a.z},D{a.x,b.y,a.z};
    V E{a.x,a.y,b.z},F{b.x,a.y,b.z},G{b.x,b.y,b.z},H{a.x,b.y,b.z};
    face(A,B,C,D,{0,0,-1},m);face(E,H,G,F,{0,0,1},m);
    face(A,D,H,E,{-1,0,0},m);face(B,F,G,C,{1,0,0},m);
    face(D,C,G,H,{0,1,0},m);face(A,E,F,B,{0,-1,0},m);
}
void harbor(){
    // Uzun, tek köprü. Kesitler aynı dünya koordinatlarında; kamera yakın kesiti de görür.
    for(int x=-168;x<510;x+=12){
        box({float(x),13.25f,8.8f},{float(x+12),14,17.2f},13);
        for(float z:{8.8f,17.2f}) {
            box({float(x),14.45f,z-.06f},{float(x+12),14.58f,z+.06f},4);
            box({float(x),14.02f,z-.06f},{float(x+12),14.12f,z+.06f},4);
            for(int k=0;k<12;k+=3)box({float(x+k),14,z-.06f},{float(x+k)+.12f,14.6f,z+.06f},4);
        }
        if(x%36==0){
            box({float(x)-1.4f,0,11.1f},{float(x)+1.4f,13.25f,14.9f},12);
            box({float(x)-2.2f,12.7f,8.8f},{float(x)+2.2f,13.3f,17.2f},12);
        }
    }
    // Demiryolu kıyısı ve raylar. Raylar ve traversler doğrudan zemine çizilir.
    for(int x=-168;x<620;x+=12){
        box({float(x),0,-92},{float(x+12),3.05f,-70.0f},14);
        // Katener kablosu trenin üstünde sabitlenmiş bir çizgi değil, kıyıda
        // sabit altyapı. Araç sayımında tren olarak sayılmaz.
        box({float(x),8.62f,-75.022f},{float(x+12),8.66f,-74.978f},4);
        box({float(x),9.60f,-75.016f},{float(x+12),9.63f,-74.984f},4);
    }
    // Düşük kıyı ışıkları; araçları görsel olarak kapatmaz.
    for(int x=-90;x<280;x+=28){
        box({float(x),3.1f,-80.9f},{float(x)+.22f,9.5f,-80.68f},4);
        box({float(x)-.3f,9.35f,-81},{float(x)+.5f,9.6f,-80.4f},10);
    }
}
void vehicle(int i){
    const auto &m=models[i];
    for(size_t j=0;j<m.size();j+=3){
        V p[3],n[3];
        for(int k=0;k<3;k++){
            Vertex a=m[j+k];V b=a.pos;
            n[k]={float(a.nx),float(a.ny),float(a.nz)};
            if(a.cx<9999 && a.cy>.01f){
                float ang=-(i==0?8:12)*timeSec/a.cy,cs=cosf(ang),sn=sinf(ang);
                auto rot=[&](V v){return V{v.x*cs-v.y*sn,v.x*sn+v.y*cs,v.z};};
                V o{a.cx,a.cy,0};b=rot(b-o)+o;n[k]=rot(n[k]);
            }
            p[k]=project(b+pos[i]);
        }
        triangle(buffer,p[0],p[1],p[2],n[0],n[1],n[2],m[j].mat+32*(i+1));
    }
}
V shadeRelay(Pixel px,V ray,int x,int y){
    int i=px.material/32-1, m=px.material%16;
    V world=eye+ray*px.depth,p=i>=0?world-pos[i]:world,n=px.norm,v=ray.unit()*-1;
    if(n.dot(v)<0)n=n*-1;
    V refl=n*(2*n.dot(v))-v;
    float light=sat(n.dot(key)),rim=powf(sat(1-n.dot(v)),3);
    static const V paint[]={{177,184,180},{20,63,70},{10,16,20},{8,24,36},{80,97,107},
        {225,151,55},{112,54,36},{40,66,79},{146,125,97},{55,67,74},{465,403,312},{230,32,11},
        {74,83,84},{30,38,40},{59,62,55},{105,118,112}};
    if(m==10)return i==0?ice*620+white*185:sun*440;
    if(m==11)return paint[m];
    float ribs=1;
    if(px.material%32>=16){
        bool side=abs(n.z)>.5;float a=side?p.x:p.z;
        ribs=.57+.43*s(-.6,.3,sinf(a*20));
        n=(n+(side?V{1,0,0}:V{0,0,1})*(.57*cosf(a*20))).unit();
    }
    float stain=fbm(p.x*2.2+p.z*.7,p.y*.91+p.z*.2,4,.55);
    float grit=noise(p.x*27+p.z*17,p.y*29);
    float ambient=.56+.39*n.y;
    float spec=m==3?1:m==4?.8:m==2?.07:.27;
    V base=paint[m]*(V{.67,.90,1.06}*ambient+sun*(1.18*light));
    if(m==5)base=paint[m]*(.65+.33*ambient+.32*light);
    if(i>=0&&(m==5||i==2)&&p.z>0){
        float center=i==0?-.95f:i==1?6.4f:i==2?13.6f:-8.6f;
        float mid=i==0?2.71f:i==1?14.15f:i==2?0.f:2.65f;
        float width=i==2?10:6.2f, u=.5f+(p.x-center)/width, v=.5f-(p.y-mid)*5.594f/width;
        if(u>0&&u<1&&v>0&&v<1){
            float ink=logo[min(255,int(v*256))*1432+min(1431,int(u*1432))]/255.f;
            base=mix(base,i==2?V{239,182,84}:V{24,42,42},ink);
        }
    }
    V env=skyWorld({refl.x,max(.006f,abs(refl.y)),refl.z});
    if(m==3)base=V{6,14,19}+base*.21+ice*(17+43*s(-.08,.73,refl.y)+9*stain);
    if(m==5){float edge=s(.28,.04,abs(remainderf(p.y-(i==0?1.26f:i==3?1.2f:7.4f),2.9f)));base=base*(1-.23*edge);}
    float hlight=powf(sat(key.dot(refl)),m==3?130:36);
    V result=base*ribs*(1+.25*stain+.08*(grit-.5f))+env*(spec*(.20+.70*rim))+sun*((360*spec+110)*hlight+45*rim*light);
    if(i==0&&m==0&&p.x>5.85&&p.z>.9){
        float seam=abs(p.y-3.04f+.044f*(p.x-6.65f));
        result=result*(1-.32*s(.036,.009,seam));
    }
    if(i==1||i==3){float seam=abs(remainderf(p.x,i==1?4.1f:1.7f));result=result*(1-.22*s(.056,.01,seam));}
    if(i<0&&m==13&&n.y>.8){
        float lane=s(.085,.035,abs(world.z-13))*stripe(world.x,8,3.2f);
        float edge=s(.075,.03,min(abs(world.z-9.3f),abs(world.z-16.7f)));
        result=result+V{146,139,103}*(lane+edge);
        float wet=expf(-sq(remainderf(world.x,12)/2.4f))*sat(refl.y+.7f);
        result=result+env*(.25+.32*wet);
    }
    if(i<0&&m==14&&n.y>.8){
        float dz=abs(world.z+75);
        float track=abs(dz-.76f);
        float sleepers=stripe(world.x,.72f,.30f)*s(1.75,1.23,dz);
        result=result*(.62+.38*grit)+V{49,43,35}*sleepers;
        result=mix(result,V{125,146,150},s(.085,.04,track));
    }
    float ao=0;
    for(int k=1;k<=8;k++){
        float a=.00037*w*k*k;
        int xx=x+int(a*cosf(2.4f*k)),yy=y+int(a*sinf(2.4f*k));
        if(xx<0||xx>=w||yy<0||yy>=h)continue;
        float d=(px.depth-buffer[yy*w+xx].depth)*w/max(.01f,px.depth);
        ao+=s(.32,1.8,d)*s(4*a+3,0,d);
    }
    result=result*(1-.08*ao);
    // Derinlik sisi: uzaktaki ikinci araç aynı atmosferde kalır.
    return mix(result,V{64,92,103},sat(.000002f*px.depth*px.depth));
}
V water(V ray,int i,int j,float k){
    V p=eye+ray*k;
    float q=fbm(p.x*.23f,p.z*.86f+timeSec*.32f,4,.61);
    float r=noise(p.x*2.9f,p.z*7.8f)-.5f;
    V reflectedRay{ray.x,-ray.y+.056f*q,ray.z};
    V reflectedSky=skyWorld(reflectedRay);
    float b=abs(ray.y),wake=abs(abs(p.z-pos[1].z)-8.4f+.10f*max(0.f,pos[1].x-p.x));
    float foam=s(3.6,.18f,wake+3*q)*s(42,34,p.x-pos[1].x)*s(-95,-42,p.x-pos[1].x);
    float shipshade=expf(-sq((p.z-pos[1].z)/12))*s(49,40,p.x-pos[1].x)*s(-50,-42,p.x-pos[1].x);
    V col=V{5,24,33}+reflectedSky*(.44+.35*s(.38,.02,b)+q*.24f)+ice*(foam*(.5f+q)*140+max(0.f,r)*26);
    return col*(1-.40*shipshade);
}
V relayFrame(int i,int j){
    float u=float(i-w/2)/w,v=float(h/2-j)/w;
    V ray=viewDir+(rightVec*u+up*v)*(1/zoom);
    Pixel p=buffer[j*w+i];
    float k=ray.y<-.0001f?-eye.y/ray.y:1e7f;
    if(p.depth<min(k,1e5f))return shadeRelay(p,ray,i,j);
    if(k<1e5f)return water(ray,i,j,k);
    return skyWorld(ray);
}
// Her karede gerçek z-tamponundan görünen araçların piksel sayısı. Kontrol
// modu görüntüyü üretmeden önce de çalışır; sıra tır, gemi, tren, uçak.
array<int,4> visible(){
    array<int,4> count{};
    for(int j=0;j<h;j++)for(int x=0;x<w;x++){
        Pixel p=buffer[j*w+x];int i=p.material/32-1;
        if(i<0||i>=4||p.depth>=1e5)continue;
        float u=float(x-w/2)/w,v=float(h/2-j)/w;
        V ray=viewDir+(rightVec*u+up*v)*(1/zoom);
        float k=ray.y<-.0001f?-eye.y/ray.y:1e7f;
        if(p.depth<k)count[i]++;
    }
    return {count[0],count[1],count[3],count[2]};
}
int main(int argc,char**argv){
    if(argc!=5&&argc!=6){fprintf(stderr,"aktarma en boy ilk son [--kadraj]\n");return 1;}
    bool diagnostic=argc==6&&string(argv[5])=="--kadraj";
    if(argc==6&&!diagnostic)return 1;
    w=atoi(argv[1]);h=atoi(argv[2]);int first=atoi(argv[3]),last=atoi(argv[4]);
    if(w<32||h<32||first<0||last>LAST||first>last)return 1;
    readFile("sky0",plate);readFile("logo.gray",logo);
    for(int i=0;i<4;i++)readFile("model"+to_string(i),models[i]);
    // Aynı lokomotif, altın vagon ve bir eşlik eden vagon. Uzak iki vagon
    // kısa filmde gereksiz uzun bir silüet yaratıyor; bu sabit model seçimidir,
    // oynatma sırasında nesne gizleme değildir. Katener kıyıda çiziliyor.
    vector<Vertex> shortTrain;
    for(size_t j=0;j<models[3].size();j+=3){
        auto a=models[3][j],b=models[3][j+1],c=models[3][j+2];
        float xmax=max({a.pos.x,b.pos.x,c.pos.x}),xmin=min({a.pos.x,b.pos.x,c.pos.x});
        float ymin=min({a.pos.y,b.pos.y,c.pos.y});
        if(xmax<-31.9f||(ymin>5.46f&&xmax-xmin>20))continue;
        shortTrain.insert(shortTrain.end(),{a,b,c});
    }
    models[3].swap(shortTrain);
    image.resize(w*h);
    for(int f=first;f<=last;f++){
        timeSec=f/float(FPS); speed=8;cameraRelay(timeSec);
        buffer.assign(w*h,{});harbor();
        for(int i=0;i<4;i++)vehicle(i);
        auto counts=visible();
        fprintf(stderr,"%d,%d,%d,%d,%d\n",f,counts[0],counts[1],counts[2],counts[3]);
        if(diagnostic)continue;
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++)image[j*w+i]=relayFrame(i,j);
        for(float side:{-1.f,1.f}){
            if(counts[0])lamp(pos[0]+V{8.33,.96f,side*.82f},.48,ice,206);
            if(counts[2])lamp(pos[3]+V{19.28,1.59f,side*.9f},.61,sun,218);
        }
        if(counts[3])lamp(pos[2]+V{0,3.35,0},1.7,V{1,.12,.03},160*powf(sat(cosf(6*timeSec)),12));
        // Logo okunurluğu için son yükselişte yumuşak pozlama; kamera yolu kesilmez.
        float fade=s(5.95,7.05,timeSec);
        #pragma omp parallel for
        for(int j=0;j<h;j++)for(int i=0;i<w;i++){
            float x=float(i)/w-.5f,y=float(j)/h-.5f;
            V dark=V{7,21,27}+V{18,41,43}*expf(-3.4f*(x*x+y*y));
            image[j*w+i]=mix(image[j*w+i],dark,fade*.92f);
        }
        finish();
    }
}
