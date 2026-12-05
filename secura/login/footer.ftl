<#macro content>
<footer class="text-center text-xs text-muted-foreground">
    <p>© <span id="footer-year"></span> ${realm.displayName!realm.name}</p>
</footer>
<script>
    document.getElementById("footer-year").textContent = new Date().getFullYear();
</script>
</#macro>
