# Contenedor del FRONT: Nginx sirviendo la landing y el formulario.
FROM nginx:1.27-alpine

# Valores por defecto (en Docker Compose). En Render se cambian con variables de entorno.
ENV PORT=80
ENV BACKEND_URL=http://backend:8080

# La plantilla se convierte en la configuración real al encender el contenedor.
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Archivos de la página
COPY index.html /usr/share/nginx/html/
COPY pages/ /usr/share/nginx/html/pages/
COPY style/ /usr/share/nginx/html/style/
COPY js/ /usr/share/nginx/html/js/
COPY assets/ /usr/share/nginx/html/assets/

EXPOSE 80
