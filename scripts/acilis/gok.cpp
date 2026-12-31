// Ufuk düzleminde uzak atmosfer. Film boyunca aynı yöne bakan ışık, ayrı bulut katmanları.
#include "ortak.h"
vector<unsigned char> moon;
float cloud(float x,float y){
    float q=fbm(x*5,y*9,5);
    return fbm(x*6+q*1.7,y*12+q*2,9,.57)+q*.43;
}
V sky(float x,float y){
    float X=x, h=max(0.f,y), a=-.22f;
    float d=hypotf(x-a,y-.045);
    float lit=expf(-d*4.2);
    V col=V{3,11,20}+V{27,62,73}*expf(-h*5)+V{85,76,61}*expf(-h*18);
    col=col+V{228,140,68}*(1.27*lit)+sun*(340*expf(-d*29));
    float neb=fbm(X*3,y*5,9,.62)+.18;
    col=col+ice*(neb*neb*45);
    for(float k:{390.f,120.f,49.f}){
        float xx=x*k,yy=y*k;
        int i=floorf(xx),j=floorf(yy);
        float p=hash2(i,j);
        if(p>.959){
            float r=(sq(xx-i-.5)+sq(yy-j-.5))*sq(res/k);
            col=col+mix(ice,sun,p*23-22)*(s(.05,.38,h)*(p-.958)*4700*(expf(-r*1.7)+.08*expf(-r*.13)));
        }
    }
    // Uydu: krater dokusu üstüne küresel gölge ve ince atmosfer.
    float radius=.109;
    float u=(x-.147f)/radius,v=(y-.111f)/radius;
    float r=sqrtf(u*u+v*v);
    if(r<1){
        float z=sqrtf(1-r*r), light=sat((-u)*.96-v*.21-z*.43);
        float m=moon[int((1-v)*500)*1000+int((1+u)*500)]/255.f;
        V c=V{8,22,30}+V{21,33,35}*(m*m)+V{260,225,179}*(powf(light,.56)*m)+ice*(.003/(1.003-r)*130);
        col=mix(col,c,s(.012,.25,h)*.91);
    }
    col=col+ice*(16*expf(-fabsf(1-r)*13));
    float q=cloud(X,y), haze=expf(-h*3);
    float cover=s(-.13,.16,q)*s(.008,.12,h)*haze;
    float hi=cloud(X+(a-x)*.012,y*.98);
    V c=V{8,22,33}+V{18,32,42}*(.5-q)+sun*(lit*(55+145*s(.14,-.14,q)+500*(q-hi)));
    col=mix(col,c,sat(cover*(1.62-.83*s(1.45,.7,r))));
    if(y<.2){
        for(int i=0;i<5;i++){
            float t=X+8.2*i;
            float b=(.076+fbm(t*4,7.8,10,.59)*.135)*(1-.16*i)*(.98-.68*lit);
            b+=.002*hash2(int(x*3000),i);
            if(y<b){
                float mist=(1-.21*i)*(.5+.5*s(b,-.02,y));
                col=V{5,15,22}+V{53,89,99}*mist+sun*((.38+mist)*lit*157);
            }
        }
        if(y<.03 && y>0){
            int i=int((x+1)*1480);
            float city=s(.28,.59,noise(x*6,1.3)), k=hash2(i/4,1);
            if(y<city*(.006+.014*k*k)){
                col=V{9,25,32}+ice*(hash2(i/4,7)*19)+sun*(lit*35);
                if(hash2(i,int(y*760))>.79)col=col+sun*(110*hash2(i,9));
            }
            if(y<.004&&hash2(i,int(y*1600))>.91)col=sun*(220+590*hash2(i,5));
        }
    }
    return col+sun*(800*expf(-d*137));
}
int main(){
    readFile("ay.gray",moon);
    if(moon.size()!=1000*1000)return 1;
    vector<V> plate(sw*sh);
    #pragma omp parallel for
    for(int j=0;j<sh;j++)for(int i=0;i<sw;i++)
        plate[j*sw+i]=sky(float(i-sw/2)/res,float(sh/2-j)/res);
    fwrite(plate.data(),sizeof(V),plate.size(),stdout);
}
