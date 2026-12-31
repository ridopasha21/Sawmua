"""TGTC RAR5 dosyasındaki XLS üyelerini diske çıkarmadan oku (libarchive 3.x)."""
from ctypes import CDLL, POINTER, byref, c_char_p, c_int, c_size_t, c_ssize_t, c_void_p, create_string_buffer
from ctypes.util import find_library
from pathlib import Path


def rar_xls(path):
    libname = find_library('archive')
    if not libname:
        raise RuntimeError('RAR paketi için libarchive kurulu olmalı.')
    lib = CDLL(libname)
    def bind(name, restype, *argtypes):
        fn = getattr(lib, name)
        fn.restype, fn.argtypes = restype, argtypes
        return fn
    p = c_void_p
    new = bind('archive_read_new', p)
    support = bind('archive_read_support_format_rar5', c_int, p)
    open_file = bind('archive_read_open_filename', c_int, p, c_char_p, c_size_t)
    next_header = bind('archive_read_next_header', c_int, p, POINTER(p))
    pathname = bind('archive_entry_pathname_utf8', c_char_p, p)
    read = bind('archive_read_data', c_ssize_t, p, p, c_size_t)
    error = bind('archive_error_string', c_char_p, p)
    free = bind('archive_read_free', c_int, p)
    archive = new()
    def require(status):
        if status != 0:
            raise ValueError(f'RAR okunamadı: {status}, {error(archive)!r}')
    try:
        require(support(archive))
        require(open_file(archive, bytes(Path(path)), 65536))
        entry = p()
        while True:
            code = next_header(archive, byref(entry))
            if code == 1:
                break
            require(code)
            name = pathname(entry)
            if not name:
                raise ValueError('RAR üye adı okunamadı')
            name = name.decode('utf-8')
            if not name.endswith('.xls'):
                continue
            buf = create_string_buffer(65536)
            chunks = []
            while True:
                n = read(archive, buf, len(buf))
                if n == 0:
                    break
                if n < 0:
                    require(n)
                chunks.append(buf.raw[:n])
            yield name, b''.join(chunks)
    finally:
        free(archive)
