#pragma once
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <vector>
#include <string>

using namespace std;
struct V {
    float x=0,y=0,z=0;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(float k)const{return {x*k,y*k,z*k};}
    V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
    float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    V unit()const{return *this*(1/sqrtf(max(1e-16f,dot(*this))));}
};
constexpr V white{1,1,1},sun{1,.69,.37},ice{.55,.85,1};
float sat(float x){return clamp(x,0.f,1.f);}
float s(float a,float b,float t){float x=sat((t-a)/(b-a));return x*x*(3-2*x);}
float sq(float x){return x*x;}
template<class T>T mix(T a,T b,float k){return a+(b-a)*k;}
float hash2(int x,int y){
    unsigned h=x*1597334677u+y*3812015801u;
    h=(h^(h>>16))*0x7feb352du;
    h=(h^(h>>15))*0x846ca68bu;
    return (h^(h>>16))*2.3283064e-10f;
}
float noise(float x,float y){
    int i=floorf(x),j=floorf(y);
    float a=s(0,1,x-i),b=s(0,1,y-j);
    return mix(mix(hash2(i,j),hash2(i+1,j),a),mix(hash2(i,j+1),hash2(i+1,j+1),a),b);
}
float fbm(float x,float y,int n=8,float amp=.53){
    float k=.5,v=0;
    for(int i=0;i<n;++i){
        v+=k*(noise(x,y)-.5f);
        float a=1.66*x-1.18*y; y=1.18*x+1.66*y; x=a+32;
        k*=amp;
    }
    return v;
}
template<class T>void readFile(string name, vector<T>& data){
    FILE *f=fopen(name.c_str(),"rb");
    if(!f){perror(name.c_str());exit(1);}
    fseek(f,0,SEEK_END);data.resize(ftell(f)/sizeof(T));rewind(f);
    if(fread(data.data(),sizeof(T),data.size(),f)!=data.size())exit(1);
    fclose(f);
}
constexpr int res=1600,sw=res*3/2,sh=res*2;
