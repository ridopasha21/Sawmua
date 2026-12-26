// Tuval çiziminin ortak parçaları: gölgelendirici derleme, sayıları yazma, tampon kurma. Açılış sahnesi ve röntgen geçişi kullanır.
export function glAraci(gl) {
  const yaz = { [gl.FLOAT]: 'uniform1f', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv' };
  const tampon = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const bagla = (sira, b, boy = 4, adim = 16, bas = 0) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(sira); gl.vertexAttribPointer(sira, boy, gl.FLOAT, false, adim, bas); };
  return {
    tampon, bagla,
    program(vs, fs) {
      const p = gl.createProgram(), yer = {};
      for (const [tur, kaynak] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tur); gl.shaderSource(s, kaynak); gl.compileShader(s); gl.attachShader(p, s); }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Sahne derlenemedi: ' + gl.getProgramInfoLog(p));
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const u = gl.getActiveUniform(p, i); yer[u.name] = [gl.getUniformLocation(p, u.name), u.type]; }
      return { p, yer };
    },
    ver({ p, yer }, k) {
      gl.useProgram(p);
      for (const ad in yer) { const [l, tur] = yer[ad]; if (tur === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, k[ad]); else if (yaz[tur]) gl[yaz[tur]](l, k[ad]); }   // doku hep 0. birimde
    },
    // Gövde tamponu: yer (3 sayı), teker merkezi (2 sayı), yön ve malzeme (4 küçük tam sayı)
    govde(ag) {
      const dizi = gl.createVertexArray(); gl.bindVertexArray(dizi); const b = tampon(ag); bagla(0, b, 3, 24); bagla(1, b, 2, 24, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.BYTE, false, 24, 20); return dizi;
    },
    // Ay dokusu; resim gelene dek düz renk
    doku() {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [ad, d] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, ad, d);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([150, 148, 136, 255])); gl.generateMipmap(gl.TEXTURE_2D);
      return resim => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, resim); gl.generateMipmap(gl.TEXTURE_2D); };
    },
  };
}
